import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { startDocsServer } from './server.js';

const root = resolve('build/docs');
const pages = JSON.parse(await readFile(resolve('docs', '_pages/pages.json'), 'utf8'));
assert.ok(pages.length > 0);
assert.equal(new Set(pages.map(page => page.slug)).size, pages.length);
assert.ok((await stat(resolve(root, 'assets/capacity.js'))).size < 30_000, 'Capacity bundle exceeds 30 KB');

// Previews render in the same document inside `.preview-stage` divs,
// so assertions run directly against the page DOM.
async function previewStage(example) {
    const stage = example.locator('.preview-stage');
    await stage.waitFor({ state: 'attached' });
    return stage;
}

// Static contract for every page at root and under /lattice/: titles,
// navigation state, unique IDs, page-specific TOCs, local links, and
// the no-JavaScript fallback.
async function checkStaticPages({ staticPage, page, base, documents, localLinks }) {
    for (const prefix of ['/', '/lattice/']) {
        assert.equal((await page.goto(base + prefix)).status(), 200);
        for (const { slug, title } of pages) {
            const url = `${base}${prefix}${slug}.html`;
            assert.equal((await staticPage.goto(url)).status(), 200, url);
            assert.equal(await staticPage.title(), `${title} | Lattice`);
            assert.ok(await staticPage.locator('#navigation').isVisible(), `No-JS navigation: ${url}`);
            const snapshot = await staticPage.evaluate(() => ({
                ids: [...document.querySelectorAll('[id]')].map(element => element.id),
                links: [...document.querySelectorAll('a[href]')].map(link => link.href),
                active: [...document.querySelectorAll('#navigation [aria-current]')].map(link =>
                    [link.getAttribute('aria-current'), link.pathname]),
                headings: [...document.querySelectorAll('main h2[id], main h3[id]')].map(heading => `#${heading.id}`),
                toc: [...document.querySelectorAll('.toc a')].map(link => link.getAttribute('href')),
            }));
            assert.equal(new Set(snapshot.ids).size, snapshot.ids.length, `Static IDs: ${url}`);
            assert.deepEqual(snapshot.active, [['page', `${prefix}${slug}.html`]], url);
            assert.ok(snapshot.headings.length, `Page headings: ${url}`);
            assert.deepEqual(snapshot.toc, snapshot.headings, `Page-specific TOC: ${url}`);
            documents.set(url, snapshot.ids);
            if (slug === 'index') documents.set(base + prefix, snapshot.ids);
            for (const href of snapshot.links) {
                const target = new URL(href);
                if (target.origin === base) {
                    assert.ok(target.pathname.startsWith(prefix), `Link escapes hosting prefix: ${url} -> ${href}`);
                    localLinks.add(href);
                }
            }
            for (const example of await staticPage.locator('[data-playground]').all()) {
                assert.ok(await example.locator('pre code').isVisible(), `No-JS code: ${url}`);
                assert.ok((await example.locator('pre code').textContent()).trim());
                assert.equal(await example.locator('.preview-stage').count(), 1);
            }
            if (slug === 'button') {
                assert.ok(await staticPage.locator('pre code.language-html .hljs-tag').count(), 'Build-time html highlighting');
            }
        }
    }
}

// Live chrome for every page: source toggles, editors, highlighting,
// layout at narrow and wide viewports.
async function checkLivePages({ page, base }) {
    for (const prefix of ['/', '/lattice/']) {
        for (const { slug } of pages) {
            const url = `${base}${prefix}${slug}.html`;
            assert.equal((await page.goto(url)).status(), 200, url);
            const examples = page.locator('[data-playground]');
            for (const example of await examples.all()) {
                const id = await example.getAttribute('id');
                assert.match(await example.locator('.source-toggle').textContent(), /Source/);
                assert.equal(await example.locator('div.codejar-editor').getAttribute('id'), `${id}-markup`);
                assert.ok(await example.locator('.codejar-editor .hljs-tag').count(), `Editor highlighting: ${id}`);
                assert.equal(await example.locator('.source-container').isHidden(), true, `Source collapsed: ${id}`);
            }
            const ids = await page.locator('[id]').evaluateAll(elements => elements.map(element => element.id));
            assert.equal(new Set(ids).size, ids.length, `Live IDs including editors: ${url}`);
            const active = page.locator('#navigation [aria-current]');
            assert.equal(await active.count(), 1, url);
            assert.equal(await active.getAttribute('aria-current'), 'page');
            assert.equal(await active.evaluate(link => link.pathname), `${prefix}${slug}.html`);
            for (const width of [375, 1440]) {
                await page.setViewportSize({ width, height: 900 });
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${url}: overflow at ${width}px`);
            }
        }
    }
}

// Each seeded component preview upgrades its element in the same document.
async function checkComponentPreviews({ page, base }) {
    for (const prefix of ['/', '/lattice/']) {
        for (const component of ['button', 'menu-item', 'icon']) {
            await page.goto(`${base}${prefix}${component}.html`);
            const example = page.locator(`[data-playground="${component}"]`).first();
            await example.scrollIntoViewIfNeeded();
            const stage = await previewStage(example);
            await page.waitForFunction((tag) => Boolean(window.customElements?.get(tag)), `ltc-${component}`);
            assert.ok(await stage.locator(`ltc-${component}`).count());
            assert.equal(await stage.locator('button.demo-button').count(), 0);
            assert.ok(await page.evaluate((tag) => Boolean(customElements.get(tag)), `ltc-${component}`));
        }
    }
}

// Every local link resolves, and every hash link names an ID on its page.
async function checkLocalLinks({ page, context, documents, localLinks }) {
    for (const href of localLinks) {
        const url = new URL(href);
        const hash = decodeURIComponent(url.hash.slice(1));
        url.hash = '';
        if (!documents.has(url.href)) {
            const response = await context.request.get(url.href);
            assert.equal(response.status(), 200, `Local link: ${href}`);
            const ids = await page.evaluate(html => [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('[id]')].map(element => element.id), await response.text());
            documents.set(url.href, ids);
        }
        if (hash) assert.ok(documents.get(url.href).includes(hash), `Local link target: ${href}`);
    }
}

// Each seeded YAML example renders its heading with non-empty source.
async function checkSeedExamples({ page, base }) {
    for (const [slug, example, heading] of [
        ['button', 'button-basic', 'Basic'],
        ['button', 'button-sizes', 'Sizes'],
        ['menu-item', 'menu-item-basic', 'Basic'],
        ['icon', 'icon-basic', 'Basic'],
    ]) {
        await page.goto(`${base}/lattice/${slug}.html`);
        assert.equal(await page.locator(`h3#${example}-heading`).textContent(), heading);
        assert.ok((await page.locator(`#${example}-markup`).textContent()).trim(), `Example source: ${example}`);
    }
}

async function checkCapacityCharts({ page, base }) {
    await page.goto(`${base}/lattice/capacity.html`);
    await page.locator('.capacity-heatmap').waitFor();
    assert.ok(await page.locator('.capacity-heatmap-cell').count());
    assert.ok(await page.locator('#capacity-race .capacity-bar-row').count());
    assert.ok(await page.locator('#capacity-cost .capacity-phase-row').count());

    const checkboxCell = page.locator('tr[data-component="checkbox"] .capacity-heatmap-cell').first();
    await checkboxCell.click();
    assert.equal(await page.locator('#capacity-race-component').textContent(), 'Checkbox');
    assert.equal(await checkboxCell.getAttribute('aria-pressed'), 'true');
    await checkboxCell.focus();
    await checkboxCell.press('ArrowRight');
    assert.equal(await page.locator('.capacity-tooltip').isVisible(), true);
    const tooltipBackground = await page.locator('.capacity-tooltip').evaluate((element) =>
        getComputedStyle(element).backgroundColor);
    assert.doesNotMatch(tooltipBackground, /rgba\([^)]*,\s*0\)/);

    await page.locator('input[name="capacity-unit"][value="dom"]').check();
    assert.match(await page.locator('#capacity-race .capacity-bar-row').first().getAttribute('aria-label'), /DOM elements/);

    await page.goto(`${base}/lattice/button.html`);
    await page.locator('.component-capacity-chart .capacity-bars').waitFor();
    assert.ok(await page.locator('.component-capacity-chart .capacity-bar-row').count());
    assert.equal(await page.locator('script[src="./assets/capacity.js"]').count(), 1);

    await page.goto(`${base}/lattice/shadow.html`);
    await page.locator('.capacity-unavailable').waitFor();
    assert.match(await page.locator('.capacity-unavailable').textContent(), /has not been benchmarked yet/);

    await page.goto(`${base}/lattice/index.html`);
    assert.equal(await page.locator('script[src="./assets/capacity.js"]').count(), 0);
}

// Static copy, navigation search, theme persistence, responsive widths,
// and the mobile sidebar.
async function checkChrome({ page, base, failures }) {
    await page.goto(`${base}/lattice/index.html`);
    const staticPanel = page.locator('.code-panel').filter({ has: page.locator('code.language-html') }).first();
    const staticCode = await staticPanel.locator('code').textContent();
    await staticPanel.locator('.copy').click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), staticCode, 'Copy excludes highlight spans');
    await page.locator('#nav-search').fill('ltc-menu-item');
    assert.equal(await page.locator('#navigation a:visible').count(), 1);
    await page.locator('#nav-search').press('Enter');
    await page.waitForURL('**/lattice/menu-item.html');
    await page.locator('#nav-search').fill('');
    await page.locator('#theme-toggle').click();
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    for (const width of [320, 375, 720, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Overflow at ${width}px`);
    }
    await page.setViewportSize({ width: 375, height: 812 });
    await page.locator('#menu-toggle').click();
    await page.locator('#navigation a[href="./button.html"]').click();
    await page.waitForURL('**/lattice/button.html');
    assert.equal(await page.locator('#sidebar').isVisible(), false);
    assert.deepEqual(failures, []);
}

const { server, base } = await startDocsServer({ root });
let browser;
try {
    browser = await chromium.launch();
    const context = await browser.newContext({
        viewport: { width: 1440, height: 1050 }, reducedMotion: 'reduce',
        permissions: ['clipboard-read', 'clipboard-write']
    });
    const page = await context.newPage();
    const staticContext = await browser.newContext({ javaScriptEnabled: false });
    const staticPage = await staticContext.newPage();
    const ctx = {
        page, staticPage, context, base,
        failures: [], documents: new Map(), localLinks: new Set(),
    };
    page.on('response', response => {
        if (response.status() >= 400) ctx.failures.push(response.url());
    });
    await checkStaticPages(ctx);
    await checkLivePages(ctx);
    await checkComponentPreviews(ctx);
    await checkLocalLinks(ctx);
    await checkSeedExamples(ctx);
    await checkCapacityCharts(ctx);
    await checkChrome(ctx);
    console.log(`Docs passed: ${pages.length} pages at root and /lattice/, local links and hashes, unique IDs, active navigation, page-specific TOCs, responsive layout, static/editor highlighting, YAML-driven examples, lazy live components, and no-JavaScript fallback.`);
} finally {
    await browser?.close();
    await new Promise(done => server.close(done));
}
