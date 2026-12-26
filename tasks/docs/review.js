import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { captureState } from './review/capture.js';
import { writeContactSheet } from './review/contactSheet.js';
import { stateStrategies } from './review/stateStrategies.js';
import { startDocsServer } from './server.js';

const THEMES = { dark: ['dark'], light: ['light'], both: ['dark', 'light'] };
const SETTLE_MS = 250;

function parseConfig() {
    const { values, positionals } = parseArgs({
        allowPositionals: true,
        options: {
            example: { type: 'string', default: '' },
            theme: { type: 'string', default: 'dark' },
            width: { type: 'string', default: '1920' },
            height: { type: 'string', default: '1080' },
            out: { type: 'string', default: 'build/docs-review' },
        },
    });
    const [slug] = positionals;
    if (!slug) throw new Error('Usage: npm run review:docs -- <slug> [--example name]');
    if (!Object.hasOwn(THEMES, values.theme))
        throw new Error('--theme must be dark, light, or both');
    return {
        ...values,
        slug,
        themes: THEMES[values.theme],
        viewport: { width: Number(values.width), height: Number(values.height) },
        out: resolve(values.out, positionals[0]),
    };
}

async function settle(page) {
    await page.evaluate(() => new Promise(done => {
        requestAnimationFrame(() => requestAnimationFrame(done));
    }));
    await page.waitForTimeout(SETTLE_MS);
}

async function openPage(browser, url, config, theme) {
    const page = await browser.newPage({ viewport: config.viewport });
    const errors = [];
    page.on('pageerror', error => errors.push(`page error: ${error.message}`));
    page.on('console', message => {
        if (message.type() === 'error') errors.push(`console error: ${message.text()}`);
    });
    await page.addInitScript(value => {
        localStorage.setItem('lattice-docs-theme', value);
    }, theme);
    await page.goto(url);
    return { page, errors };
}

async function centerExample(page, example) {
    await example.evaluate(node => {
        node.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    await settle(page);
}

async function focusExample(page, example) {
    await example.scrollIntoViewIfNeeded();
    const children = example.locator('.preview-stage > *');
    await children.filter({ visible: true }).first().waitFor();
}

function captureName(context, index) {
    return join(context.directory, `${context.id}-${context.theme}-${index}.png`);
}

async function capture(context, label) {
    const path = captureName(context, context.captures.length);
    await centerExample(context.page, context.example);
    const warnings = await captureState(context.page, context.example, path);
    context.captures.push({ label: `${context.theme}: ${label}`, path, warnings });
}

async function captureStrategy(context, Strategy) {
    const stage = context.example.locator('.preview-stage');
    const controls = await Strategy.controls(stage);
    for (const [index, control] of controls.entries()) {
        const strategy = new Strategy(control, index);
        for (const state of await strategy.states()) {
            await state.apply();
            await capture(context, state.label);
        }
        await strategy.reset();
    }
}

async function reviewExample(context) {
    await focusExample(context.page, context.example);
    await capture(context, 'initial');
    for (const Strategy of stateStrategies)
        await captureStrategy(context, Strategy);
}

async function reviewExamples(page, config, theme, results) {
    for (const example of await page.locator('.example').all()) {
        const id = await example.getAttribute('id');
        if (!id.includes(config.example)) continue;
        const context = {
            page, example, id, theme, directory: config.out, captures: [],
        };
        await reviewExample(context);
        results[id] = [...results[id] ?? [], ...context.captures];
    }
}

async function reviewTheme(browser, config, base, theme, results) {
    const url = config.slug === 'index' ? `${base}/` : `${base}/${config.slug}`;
    const { page, errors } = await openPage(browser, url, config, theme);
    try {
        await reviewExamples(page, config, theme, results);
    } finally {
        await page.close();
    }
    return errors.map(error => `${theme}: ${error}`);
}

function warningSuffix(warnings) {
    return warnings.length ? ` — ${warnings.join('; ')}` : '';
}

function reportLines(results, errors) {
    const lines = ['# Docs review', ''];
    for (const error of errors) lines.push(`- ${error}`);
    for (const [id, captures] of Object.entries(results)) {
        lines.push('', `## ${id}`, '');
        for (const capture of captures)
            lines.push(`- ${capture.label}${warningSuffix(capture.warnings)}`);

    }
    return lines;
}

async function writeSheets(browser, config, results) {
    const sheets = [];
    for (const [id, captures] of Object.entries(results)) {
        const path = join(config.out, `${id}.sheet.png`);
        await writeContactSheet(browser, id, captures, path);
        sheets.push(path);
    }
    return sheets;
}

async function main() {
    const config = parseConfig();
    await mkdir(config.out, { recursive: true });
    const { server, base } = await startDocsServer();
    const browser = await chromium.launch();
    try {
        const results = {};
        const errors = [];
        for (const theme of config.themes)
            errors.push(...await reviewTheme(browser, config, base, theme, results));
        const sheets = await writeSheets(browser, config, results);
        const report = reportLines(results, errors).join('\n');
        await writeFile(join(config.out, 'report.md'), `${report}\n`);
        console.log(report);
        console.log(`\nContact sheets:\n${sheets.join('\n')}`);
    } finally {
        await browser.close();
        server.close();
    }
}

await main();
