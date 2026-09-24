import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';

const root = resolve('build/docs');
const pages = JSON.parse(await readFile(resolve('docs', '_pages/pages.json'), 'utf8'));
assert.ok(pages.length > 0);
assert.equal(new Set(pages.map(page => page.slug)).size, pages.length);
const server = createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname
        .replace(/^\/lattice\//, '/');
    const file = resolve(root, `.${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`);
    if (!file.startsWith(root + sep)) {
        response.writeHead(403).end();
        return;
    }
    try {
        const content = await readFile(file);
        response.setHeader('Content-Type', {
            '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml'
        }[extname(file)] || 'application/octet-stream');
        response.end(content);
    } catch {
        response.writeHead(404).end();
    }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
    browser = await chromium.launch();
    const context = await browser.newContext({
        viewport: { width: 1440, height: 1050 }, reducedMotion: 'reduce',
        permissions: ['clipboard-read', 'clipboard-write']
    });
    const page = await context.newPage();
    const failures = [];
    page.on('response', response => {
        if (response.status() >= 400) failures.push(response.url());
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    const staticContext = await browser.newContext({ javaScriptEnabled: false });
    const staticPage = await staticContext.newPage();
    const documents = new Map();
    const localLinks = new Set();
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
                assert.equal(await example.locator('iframe').isVisible(), false);
            }
            if (slug === 'button') {
                for (const language of ['html', 'javascript']) {
                    assert.ok(await staticPage.locator(`pre code.language-${language} .token`).count(), `Build-time ${language} highlighting`);
                }
            }

            const componentRequests = [];
            const trackComponents = request => {
                if (request.url().includes('/assets/components/')) componentRequests.push(request.url());
            };
            page.on('request', trackComponents);
            assert.equal((await page.goto(url)).status(), 200, url);
            const examples = page.locator('[data-playground]');
            for (const example of await examples.all()) {
                const id = await example.getAttribute('id');
                assert.equal(await example.locator('.code-editor textarea').getAttribute('id'), `${id}-markup`);
                assert.ok(await example.locator('.editor-highlight code .token').count(), `Editor highlighting: ${id}`);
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
            if (await examples.count() === 0) assert.deepEqual(componentRequests, [], `No component fetch on guide: ${url}`);
            page.off('request', trackComponents);
        }
        for (const component of ['button', 'menu-item', 'icon']) {
            await page.goto(`${base}${prefix}${component}.html`);
            const example = page.locator(`[data-playground="${component}"]`).first();
            await example.scrollIntoViewIfNeeded();
            const frame = example.frameLocator('iframe');
            await frame.locator('#status[data-state]').waitFor();
            assert.ok(await frame.locator(`#stage ltc-${component}`).count());
            assert.equal(await frame.locator('#stage button.demo-button').count(), 0);
            const state = await frame.locator('#status').getAttribute('data-state');
            if (state === 'error') {
                // This checks error reporting, not whether unfinished components work.
                assert.ok(await frame.locator('#errors').isVisible());
                assert.ok((await frame.locator('#error-log').textContent()).length);
                if (prefix === '/') console.log(`${component}: runtime error reported: ${(await frame.locator('#error-log').textContent()).split('\n')[0]}`);
            } else {
                assert.equal(state, 'loaded');
                assert.ok(await frame.locator('body').evaluate((body, tag) => Boolean(customElements.get(tag)), `ltc-${component}`));
            }
        }
    }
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

    await page.goto(`${base}/lattice/button.html`);
    const example = page.locator('#button-basic');
    await example.scrollIntoViewIfNeeded();
    const editor = example.locator('textarea');
    const preview = example.frameLocator('iframe');
    await preview.locator('#status[data-state="loaded"]').waitFor();
    const nativeButton = preview.locator('#stage ltc-button > button');
    assert.equal(await nativeButton.count(), 1);
    assert.equal(await nativeButton.textContent(), 'Save changes');
    assert.equal(await nativeButton.getAttribute('type'), 'button');
    assert.ok(await nativeButton.isEnabled());
    assert.equal(await preview.locator('ltc-button').getAttribute('aria-busy'), null);
    const initial = await editor.inputValue();
    assert.equal(initial, '<ltc-button>Save changes</ltc-button>');
    const before = await example.locator('iframe').getAttribute('srcdoc');
    const sizes = page.locator('#button-sizes');
    const sizesBefore = await sizes.locator('iframe').getAttribute('srcdoc');
    const sizesMarkup = await sizes.locator('textarea').inputValue();
    await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
    await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
    await editor.fill('<ltc-button>First edit</ltc-button>');
    await page.clock.runFor(399);
    assert.ok(await example.locator('iframe').getAttribute('srcdoc') === before, 'No update before debounce');
    await editor.fill('<ltc-button color="primary">Final edit</ltc-button>');
    await page.clock.runFor(399);
    assert.ok(await example.locator('iframe').getAttribute('srcdoc') === before, 'Further input restarts debounce');
    await page.clock.runFor(1);
    await preview.locator('ltc-button button').filter({ hasText: 'Final edit' }).waitFor();
    assert.equal(await editor.evaluate(element => element === document.activeElement), true, 'Preview preserves editor focus');
    assert.equal(await sizes.locator('iframe').getAttribute('srcdoc'), sizesBefore, 'Examples are independent, including inactive previews');
    assert.equal(await sizes.locator('textarea').inputValue(), sizesMarkup);
    assert.equal(await preview.locator('ltc-button').getAttribute('color'), 'primary');
    assert.ok(await example.locator('.code-editor .editor-highlight code .token.attr-name').count());
    assert.equal(await example.locator('.editor-highlight code').textContent(), `${await editor.inputValue()}\n`);
    await example.locator('.copy').click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await editor.inputValue());

    // IME composition must not publish partial text, even beyond the debounce.
    const edited = await example.locator('iframe').getAttribute('srcdoc');
    await editor.dispatchEvent('compositionstart');
    await editor.fill('<ltc-button>Composed</ltc-button>');
    await page.clock.runFor(800);
    assert.ok(await example.locator('iframe').getAttribute('srcdoc') === edited);
    await editor.dispatchEvent('compositionend');
    await page.clock.runFor(400);
    await preview.locator('ltc-button button').filter({ hasText: 'Composed' }).waitFor();

    assert.equal(await example.locator('iframe').getAttribute('sandbox'), 'allow-scripts');
    assert.equal(await preview.locator('body').evaluate(() => {
        try { void parent.document; return false; } catch { return true; }
    }), true, 'Preview cannot access the parent document');

    // Closing script tags remain data in the shell; handlers run only inside
    // the sandbox. Errors are shown there and disappear on the next render.
    await editor.fill('<p id="literal">&lt;/script&gt;</p><button id="probe" onclick="throw new Error(\'playground diagnostic\')">Test error</button><script>parent.document.body.textContent = "escaped";</script>');
    await page.clock.runFor(400);
    await preview.locator('#probe').click();
    await preview.locator('#error-log').filter({ hasText: 'playground diagnostic' }).waitFor();
    assert.equal(await preview.locator('#literal').textContent(), '</script>');
    assert.ok(await page.locator('#navigation').isVisible());
    await editor.fill('');
    await page.clock.runFor(400);
    await preview.locator('#status').filter({ hasText: 'Empty preview' }).waitFor();
    assert.equal(await preview.locator('#stage').textContent(), '');
    assert.equal(await preview.locator('#errors').isVisible(), false);
    await editor.fill('<ltc-button>Pending reset</ltc-button>');
    await example.locator('.reset-example').click();
    assert.equal(await editor.inputValue(), initial);
    await preview.locator('ltc-button button').filter({ hasText: 'Save changes' }).waitFor();
    await page.clock.runFor(800);
    assert.equal(await preview.locator('ltc-button').count(), 1, 'Reset cancels a queued edit');
    assert.equal(await example.locator('.editor-highlight code').textContent(), `${initial}\n`);
    await page.clock.resume();
    const staticPanel = page.locator('.code-panel').filter({ has: page.locator('code.language-javascript') }).first();
    const staticCode = await staticPanel.locator('code').textContent();
    await staticPanel.locator('.copy').click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), staticCode, 'Copy excludes Prism spans');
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

    const missingBundle = await context.newPage();
    await missingBundle.route('**/assets/components/index.js', route => route.fulfill({ status: 404, body: '' }));
    await missingBundle.goto(`${base}/lattice/button.html`);
    await missingBundle.locator('#button-basic').scrollIntoViewIfNeeded();
    await missingBundle.frameLocator('#button-basic iframe').locator('#status[data-state="error"]').waitFor();
    await missingBundle.frameLocator('#button-basic iframe').locator('#error-log').filter({ hasText: 'Could not load the library bundle' }).waitFor();
    console.log(`Docs passed: ${pages.length} pages at root and /lattice/, local links and hashes, unique IDs, active navigation, page-specific TOCs, responsive layout, static/editor highlighting, lazy live components, debounced edits, IME, reset/copy, sandbox isolation, error recovery, missing bundle, and no-JavaScript fallback.`);
} finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
}
