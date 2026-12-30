import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { variants } from './css-cost-variants.js';

const BASE_CSS = `
.h { display: block; padding: 4px; font: 14px sans-serif; }
.h > button {
    display: inline-flex; align-items: center; gap: 4px; padding: 0 8px; height: 32px;
}
`;

const HOST_MARKUP = '<div class="h" data-v="v0"><button class="c" type="button">'
    + '<span data-slot="prefix">+</span><span data-slot="body">Save</span>'
    + '<span data-slot="suffix">S</span></button></div>';

function parseConfig() {
    const { values } = parseArgs({
        options: {
            hosts: { type: 'string', default: '10000' },
            rules: { type: 'string', default: '50' },
            rounds: { type: 'string', default: '7' },
            filter: { type: 'string', default: '' },
        },
    });
    return {
        hosts: Number(values.hosts),
        rules: Number(values.rules),
        rounds: Number(values.rounds),
        filter: values.filter,
    };
}

function measureInPage({ hosts, markup }) {
    const frame = () => new Promise(resolve => { requestAnimationFrame(resolve); });
    const time = action => {
        const start = performance.now();
        action();
        document.body.getBoundingClientRect();
        return performance.now() - start;
    };
    const template = document.createElement('template');
    template.innerHTML = markup;
    const root = document.createElement('div');
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < hosts; index++)
        fragment.append(template.content.firstElementChild.cloneNode(true));
    document.body.append(root);
    return frame().then(async () => {
        const initial = time(() => root.append(fragment));
        await frame();
        const restyle = time(() => {
            for (const host of root.children) host.dataset.v = 'v1';
        });
        await frame();
        const child = time(() => {
            for (const host of root.children)
                host.firstElementChild.firstElementChild.dataset.slot = 'other';
        });
        root.remove();
        await frame();
        return { initial, restyle, child };
    });
}

async function sample(browser, variant, config) {
    const page = await browser.newPage();
    const css = variant.css(config.rules);
    const html = `<!doctype html><style>${BASE_CSS}\n${css}</style><body></body>`;
    await page.setContent(html);
    const input = { hosts: config.hosts, markup: HOST_MARKUP };
    await page.evaluate(measureInPage, input);
    const result = await page.evaluate(measureInPage, input);
    await page.close();
    return result;
}

function median(values) {
    const sorted = [...values].sort((first, second) => first - second);
    return sorted[Math.floor(sorted.length / 2)];
}

function summarize(samples) {
    const pick = key => median(samples.map(entry => entry[key]));
    return { initial: pick('initial'), restyle: pick('restyle'), child: pick('child') };
}

function relative(value, reference) {
    if (!reference) return `${value.toFixed(1)}`;
    const change = (value / reference - 1) * 100;
    return `${value.toFixed(1)} (${change >= 0 ? '+' : ''}${change.toFixed(0)}%)`;
}

function report(selected, results) {
    return selected.map(variant => {
        const result = results.get(variant.name);
        const reference = results.get(variant.reference) ?? null;
        return {
            variant: variant.name,
            'compared with': variant.reference ?? '',
            'first render ms': relative(result.initial, reference?.initial),
            'restyle ms': relative(result.restyle, reference?.restyle),
            'child change ms': relative(result.child, reference?.child),
        };
    });
}

function referenceChain(variant) {
    const byName = new Map(variants.map(entry => [entry.name, entry]));
    const chain = [];
    for (let entry = variant; entry; entry = byName.get(entry.reference))
        chain.push(entry.name);
    return chain;
}

function selectVariants(filter) {
    const matching = variants.filter(variant => variant.name.includes(filter));
    const needed = new Set(matching.flatMap(referenceChain));
    return variants.filter(variant => needed.has(variant.name));
}

async function main() {
    const config = parseConfig();
    const selected = selectVariants(config.filter);
    const samples = new Map(selected.map(variant => [variant.name, []]));
    const browser = await chromium.launch();
    for (let round = 0; round < config.rounds; round++) {
        const order = round % 2 ? [...selected].reverse() : selected;
        for (const variant of order)
            samples.get(variant.name).push(await sample(browser, variant, config));
    }
    const version = browser.version();
    await browser.close();
    const summaries = [...samples].map(([name, entries]) => [name, summarize(entries)]);
    const results = new Map(summaries);
    console.log(`${config.hosts} hosts, ${config.rules} rules per variant, `
        + `${config.rounds} rounds, Chromium ${version}`);
    console.table(report(selected, results));
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
