import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { checkDocsAccessibility } from './accessibilityChecks.js';
import { checkCapacityCharts, checkCapacityScenarioCoverage } from './capacityChecks.js';
import { checkEventDocumentation } from './eventChecks.js';
import { checkComponentStylesOutrankDocs } from './layerChecks.js';
import { checkLlmsDocs } from './llmsChecks.js';
import { checkProseInlineCode } from './proseChecks.js';
import { startDocsServer } from './server.js';

const HOSTING_PREFIXES = ['/', '/lattice/'];
const CAPACITY_BUNDLE_LIMIT = 30_000;
const CAPACITY_RESULTS_PATH = 'assets/capacity-results.json';
const SOURCE_LABEL_PATTERN = /Source/;

const root = resolve('build/docs');
const hasCapacityResults = existsSync(resolve(root, CAPACITY_RESULTS_PATH));
const pagesPath = resolve('docs', '_pages/pages.json');
const pages = JSON.parse(await readFile(pagesPath, 'utf8'));
assert.ok(pages.length > 0);
assert.equal(new Set(pages.map(page => page.slug)).size, pages.length);
const capacityBundle = await stat(resolve(root, 'assets/capacity.js'));
assert.ok(
    capacityBundle.size < CAPACITY_BUNDLE_LIMIT,
    'Capacity bundle exceeds 30 KB'
);

async function previewStage(example) {
    const stage = example.locator('.preview-stage');
    await stage.waitFor({ state: 'attached' });
    return stage;
}

function pagePath(prefix, slug) {
    return slug === 'index' ? prefix : `${prefix}${slug}`;
}

function pageUrls(base) {
    const urls = [];
    for (const prefix of HOSTING_PREFIXES) {
        for (const { slug, title } of pages)
            urls.push({ prefix, slug, title, url: `${base}${pagePath(prefix, slug)}` });
    }
    return urls;
}

function readStaticSnapshot() {
    const values = (selector, read) => {
        return [...document.querySelectorAll(selector)].map(read);
    };
    return {
        ids: values('[id]', element => element.id),
        links: values('a[href]', link => link.href),
        active: values('#navigation [aria-current]', link => {
            return [link.getAttribute('aria-current'), link.pathname];
        }),
        headings: values('main h2[id], main h3[id]', heading => `#${heading.id}`),
        toc: values('.toc a', link => link.getAttribute('href')),
    };
}

function collectLocalLinks({ base, localLinks }, { prefix, url }, links) {
    for (const href of links) {
        const target = new URL(href);
        if (target.origin !== base) continue;
        assert.ok(
            target.pathname.startsWith(prefix),
            `Link escapes hosting prefix: ${url} -> ${href}`
        );
        localLinks.add(href);
    }
}

async function checkStaticExamples(staticPage, url) {
    for (const example of await staticPage.locator('[data-playground]').all()) {
        const code = example.locator('pre code');
        assert.ok(await code.isVisible(), `No-JS code: ${url}`);
        assert.ok((await code.textContent()).trim());
        assert.equal(await example.locator('.preview-stage').count(), 1);
    }
}

async function checkStaticPage(ctx, entry) {
    const { staticPage, base, documents } = ctx;
    const { prefix, slug, title, url } = entry;
    assert.equal((await staticPage.goto(url)).status(), 200, url);
    assert.equal(await staticPage.title(), `${title} | Lattice`);
    const navigationVisible = await staticPage.locator('#navigation').isVisible();
    assert.ok(navigationVisible, `No-JS navigation: ${url}`);
    const snapshot = await staticPage.evaluate(readStaticSnapshot);
    assert.equal(new Set(snapshot.ids).size, snapshot.ids.length, `Static IDs: ${url}`);
    assert.deepEqual(snapshot.active, [['page', pagePath(prefix, slug)]], url);
    assert.ok(snapshot.headings.length, `Page headings: ${url}`);
    assert.deepEqual(snapshot.toc, snapshot.headings, `Page-specific TOC: ${url}`);
    documents.set(url, snapshot.ids);
    if (slug === 'index') documents.set(base + prefix, snapshot.ids);
    collectLocalLinks(ctx, entry, snapshot.links);
    await checkStaticExamples(staticPage, url);
}

async function checkStaticPages(ctx) {
    for (const prefix of HOSTING_PREFIXES)
        assert.equal((await ctx.page.goto(ctx.base + prefix)).status(), 200);
    for (const entry of pageUrls(ctx.base))
        await checkStaticPage(ctx, entry);
    await checkBuildTimeHighlighting(ctx);
    await checkEditorScriptHighlighting(ctx);
}

async function checkBuildTimeHighlighting({ staticPage, base }) {
    await staticPage.goto(`${base}/lattice/button`);
    const tags = staticPage.locator('pre code.language-html .hljs-tag');
    assert.ok(await tags.count(), 'Build-time html highlighting');
}

async function checkEditorScriptHighlighting({ page, base }) {
    await page.goto(`${base}/lattice/data-treegrid`);
    const keywords = page.locator('.codejar-editor .language-javascript .hljs-keyword');
    assert.ok(await keywords.count(), 'Editor script highlighting');
}

async function checkLiveExample(example) {
    const id = await example.getAttribute('id');
    const toggle = await example.locator('.source-toggle').textContent();
    assert.match(toggle, SOURCE_LABEL_PATTERN);
    const editor = example.locator('div.codejar-editor');
    assert.equal(await editor.getAttribute('id'), `${id}-markup`);
    const highlighted = await example.locator('.codejar-editor .hljs-tag').count();
    assert.ok(highlighted, `Editor highlighting: ${id}`);
    const collapsed = await example.locator('.source-container').isHidden();
    assert.equal(collapsed, true, `Source collapsed: ${id}`);
}

function hasHorizontalOverflow() {
    return document.documentElement.scrollWidth > innerWidth;
}

async function checkNoOverflow(page, widths, label, height = 900) {
    for (const width of widths) {
        await page.setViewportSize({ width, height });
        const overflow = await page.evaluate(hasHorizontalOverflow);
        assert.equal(overflow, false, `${label}overflow at ${width}px`);
    }
}

async function checkLivePage({ page }, { prefix, slug, url }) {
    assert.equal((await page.goto(url)).status(), 200, url);
    for (const example of await page.locator('[data-playground]').all())
        await checkLiveExample(example);
    const ids = await page.locator('[id]').evaluateAll(elements => {
        return elements.map(element => element.id);
    });
    assert.equal(new Set(ids).size, ids.length, `Live IDs including editors: ${url}`);
    const active = page.locator('#navigation [aria-current]');
    assert.equal(await active.count(), 1, url);
    assert.equal(await active.getAttribute('aria-current'), 'page');
    const activePath = await active.evaluate(link => link.pathname);
    assert.equal(activePath, pagePath(prefix, slug));
    await checkNoOverflow(page, [375, 1440], `${url}: `);
}

async function checkLivePages(ctx) {
    for (const entry of pageUrls(ctx.base))
        await checkLivePage(ctx, entry);
}

function isDefined(tag) {
    return Boolean(window.customElements?.get(tag));
}

async function checkComponentPreview({ page, base }, prefix, component) {
    const tag = `ltc-${component}`;
    await page.goto(`${base}${prefix}${component}`);
    const example = page.locator(`[data-playground="${component}"]`).first();
    await example.scrollIntoViewIfNeeded();
    const stage = await previewStage(example);
    await page.waitForFunction(isDefined, tag);
    assert.ok(await stage.locator(tag).count());
    assert.equal(await stage.locator('button.demo-button').count(), 0);
    assert.ok(await page.evaluate(isDefined, tag));
}

async function checkComponentPreviews(ctx) {
    for (const prefix of HOSTING_PREFIXES) {
        for (const component of ['button', 'menu-item', 'icon'])
            await checkComponentPreview(ctx, prefix, component);
    }
}

function parseIds(html) {
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    return [...parsed.querySelectorAll('[id]')].map(element => element.id);
}

async function loadDocumentIds({ page, context, documents }, href, url) {
    if (documents.has(url)) return;
    const response = await context.request.get(url);
    assert.equal(response.status(), 200, `Local link: ${href}`);
    documents.set(url, await page.evaluate(parseIds, await response.text()));
}

async function checkLocalLinks(ctx) {
    for (const href of ctx.localLinks) {
        const url = new URL(href);
        const hash = decodeURIComponent(url.hash.slice(1));
        url.hash = '';
        await loadDocumentIds(ctx, href, url.href);
        if (!hash) continue;
        const ids = ctx.documents.get(url.href);
        assert.ok(ids.includes(hash), `Local link target: ${href}`);
    }
}

async function checkSeedExamples({ page, base }) {
    for (const [slug, example, heading] of [
        ['button', 'button-basic', 'Basic'],
        ['button', 'button-sizes', 'Sizes'],
        ['menu-item', 'menu-item-basic', 'Basic'],
        ['icon', 'icon-basic', 'Basic'],
    ]) {
        await page.goto(`${base}/lattice/${slug}`);
        const title = await page.locator(`h3#${example}-heading`).textContent();
        assert.equal(title, heading);
        const source = await page.locator(`#${example}-markup`).textContent();
        assert.ok(source.trim(), `Example source: ${example}`);
    }
}

async function checkCopyAndSearch(page) {
    const staticPanel = page.locator('.code-panel')
        .filter({ has: page.locator('code.language-html') })
        .first();
    const staticCode = await staticPanel.locator('code').textContent();
    await staticPanel.locator('.copy').click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(copied, staticCode, 'Copy excludes highlight spans');
    await page.locator('#nav-search').fill('ltc-menu-item');
    assert.equal(await page.locator('#navigation a:visible').count(), 1);
    await page.locator('#nav-search').press('Enter');
    await page.waitForURL('**/lattice/menu-item');
    await page.locator('#nav-search').fill('');
}

async function checkMobileSidebar(page) {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.locator('#menu-toggle').click();
    await page.locator('#navigation a[href="./button"]').click();
    await page.waitForURL('**/lattice/button');
    assert.equal(await page.locator('#sidebar').isVisible(), false);
}

async function checkChrome({ page, base, failures }) {
    await page.goto(`${base}/lattice/`);
    await checkCopyAndSearch(page);
    await page.locator('#theme-toggle').click();
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    await checkNoOverflow(page, [320, 375, 720, 768, 1024, 1440], '');
    await checkMobileSidebar(page);
    assert.deepEqual(failures, []);
}

function isExpectedFailure(url) {
    return !hasCapacityResults && url.endsWith(`/${CAPACITY_RESULTS_PATH}`);
}

async function checkAvailableCapacityCharts(ctx) {
    if (hasCapacityResults) return checkCapacityCharts(ctx);
    console.warn(`Skipped benchmark chart checks: ${CAPACITY_RESULTS_PATH} is missing.`);
}

async function createContext(browser, base) {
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
        if (response.status() < 400 || isExpectedFailure(response.url())) return;
        ctx.failures.push(response.url());
    });
    return ctx;
}

const { server, base } = await startDocsServer({ root });
let browser;
try {
    browser = await chromium.launch();
    const ctx = await createContext(browser, base);
    await checkStaticPages(ctx);
    await checkLivePages(ctx);
    await checkComponentPreviews(ctx);
    await checkLocalLinks(ctx);
    await checkSeedExamples(ctx);
    await checkCapacityScenarioCoverage();
    await checkEventDocumentation(ctx);
    await checkLlmsDocs(ctx);
    await checkProseInlineCode(root);
    await checkAvailableCapacityCharts(ctx);
    await checkDocsAccessibility(ctx, root);
    await checkComponentStylesOutrankDocs(ctx);
    await checkChrome(ctx);
    console.log(
        `Docs passed: ${pages.length} pages at root and /lattice/, local links `
        + 'and hashes, unique IDs, active navigation, page-specific TOCs, '
        + 'responsive layout, static/editor highlighting, YAML-driven examples, '
        + 'lazy live components, and no-JavaScript fallback.'
    );
} finally {
    await browser?.close();
    await new Promise(done => {
        server.close(done);
    });
}
