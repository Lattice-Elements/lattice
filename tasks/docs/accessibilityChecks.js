import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import axe from 'axe-core';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];

function formatViolation(theme, file, violation) {
    const sample = violation.nodes[0];
    const details = sample ? ` — ${sample.html} (${sample.failureSummary})` : '';
    return `[${theme}] ${file}: ${violation.id} (${violation.impact})${details}`;
}

async function applyTheme(page, theme) {
    await page.evaluate(next => {
        const doc = globalThis.document;
        doc.documentElement.dataset.theme = next;
        doc.documentElement.classList.toggle('ltc-theme-dark', next === 'dark');
        doc.documentElement.classList.toggle('ltc-theme-light', next === 'light');
        for (const link of doc.querySelectorAll('link[data-theme]'))
            link.disabled = link.dataset.theme !== next;
    }, theme);
}

async function runAxeOnPage(page, theme, file) {
    await applyTheme(page, theme);
    const results = await page.evaluate(tags => {
        return globalThis.axe.run(globalThis.document, {
            runOnly: { type: 'tag', values: tags },
        });
    }, AXE_TAGS);
    return results.violations.map(violation => formatViolation(theme, file, violation));
}

export async function checkDocsAccessibility(
    { page, base },
    root = resolve('build/docs')
) {
    const files = (await readdir(root)).filter(file => file.endsWith('.html')).sort();
    assert.ok(files.length > 0, 'No built docs HTML files found');
    const failures = [];
    for (const file of files) {
        const url = `${base}/${file}`;
        const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
        assert.equal(response.status(), 200, `Accessibility check status: ${file}`);
        await page.addScriptTag({ content: axe.source });
        failures.push(...await runAxeOnPage(page, 'dark', file));
        failures.push(...await runAxeOnPage(page, 'light', file));
    }
    assert.deepEqual(
        failures,
        [],
        `Docs accessibility violations (${failures.length}):\n${failures.join('\n')}`
    );
}
