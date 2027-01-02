import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { getBrowserType } from './browser.js';
import { runInDocker } from './docker.js';
import { validatePackage } from './validate-package.js';

const contentTypes = {
    '.css': 'text/css',
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.map': 'application/json',
};

const SSR_HTML = `<!doctype html>
<html lang="en" class="ltc-theme-dark">
<head>
    <meta charset="utf-8">
    <link rel="stylesheet" href="/dist/css/theme/lattice-dark.css">
    <link rel="stylesheet" href="/dist/css/components.css" data-lattice-components>
</head>
<body>
    <form id="ssr-form">
        <ltc-card class="ltc-card" data-ssr>
            <div data-slot="header">Profile</div>
            <div data-slot="body">
                <ltc-input class="ltc-input" label="Email"
                    name="email" clearable data-ssr>
                    <label data-slot="label" for="ssr-email">Email</label>
                    <div class="ltc-input-box">
                        <input id="ssr-email" name="email" type="email" value="">
                        <button type="button" class="ltc-input-clear"
                            tabindex="-1" hidden></button>
                    </div>
                </ltc-input>
                <ltc-checkbox class="ltc-checkbox" name="subscribe" data-ssr>
                    <label data-slot="body">
                        <span class="ltc-checkbox-box"></span>
                        <input type="checkbox" name="subscribe">
                        Subscribe
                    </label>
                </ltc-checkbox>
                <ltc-details class="ltc-details" summary="Details" data-ssr>
                    <details>
                        <summary>Details<ltc-icon library="core"
                            name="chevron-right"></ltc-icon></summary>
                        <div data-slot="body">Extra info</div>
                    </details>
                </ltc-details>
                <ltc-button class="ltc-button" color="primary" type="submit" data-ssr>
                    <button type="submit"><span data-slot="body">Save</span></button>
                </ltc-button>
            </div>
        </ltc-card>
    </form>
</body>
</html>`;

async function serveFile(request, response) {
    if (request.url === '/') {
        response.setHeader('Content-Type', 'text/html');
        response.end('<!doctype html><html><head></head><body></body></html>');
        return;
    }

    if (request.url === '/ssr') {
        response.setHeader('Content-Type', 'text/html');
        response.end(SSR_HTML);
        return;
    }

    const path = resolve(`.${new URL(request.url, 'http://localhost').pathname}`);
    const distribution = `${resolve('dist')}/`;
    if (!path.startsWith(distribution)) {
        response.writeHead(404).end();
        return;
    }

    try {
        const contentType = contentTypes[extname(path)] || 'application/octet-stream';
        response.setHeader('Content-Type', contentType);
        response.end(await readFile(path));
    } catch {
        response.writeHead(404).end();
    }
}

async function main() {
    const { values } = parseArgs({
        options: {
            browser: { type: 'string', default: 'chromium' },
            docker: { type: 'boolean', default: false },
        }
    });
    if (values.docker) {
        process.exitCode = await runInDocker(
            'tasks/test-package.js',
            ['--browser', values.browser]
        );
        return;
    }
    const browserType = getBrowserType(values.browser);
    await validatePackage();
    const server = createServer((request, response) => {
        serveFile(request, response).catch(error => {
            response.writeHead(500).end(error.message);
        });
    });
    let browser;
    try {
        await new Promise((resolvePromise, reject) => {
            server.once('error', reject);
            server.listen(0, '127.0.0.1', resolvePromise);
        });
        const origin = `http://127.0.0.1:${server.address().port}`;
        browser = await browserType.launch();

        const esmPage = await browser.newPage();
        await esmPage.goto(origin);
        const esm = await esmPage.evaluate(async () => {
            const lattice = await import('/dist/esm/index.js');
            const registeredOnImport = Boolean(customElements.get('ltc-divider'));
            const deep = await import('/dist/esm/components/divider/LatticeDivider.js');
            const sharedConstructor = deep.default === lattice.LatticeDivider;

            lattice.register(lattice.LatticeDivider);
            const divider = document.createElement('ltc-divider');
            document.body.append(divider);
            const style = document.head.querySelector('style[data-lattice]');

            lattice.register(lattice.LatticeButton, lattice.LatticeCheckbox);
            await import('/dist/esm/all.js');
            const expected = [
                'ltc-alert', 'ltc-badge', 'ltc-button', 'ltc-button-group',
                'ltc-card', 'ltc-checkbox', 'ltc-context-menu', 'ltc-details',
                'ltc-divider',
                'ltc-dropdown', 'ltc-icon', 'ltc-input', 'ltc-menu',
                'ltc-menu-bar', 'ltc-menu-item', 'ltc-option', 'ltc-popup',
                'ltc-shadow',
            ];

            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = '/dist/css/theme/lattice-dark.css';
            document.head.append(link);
            await new Promise((resolvePromise, reject) => {
                link.onload = resolvePromise;
                link.onerror = reject;
            });

            const undefinedLink = document.createElement('link');
            undefinedLink.rel = 'stylesheet';
            undefinedLink.href = '/dist/css/theme/undefined.css';
            document.head.append(undefinedLink);
            await new Promise((resolvePromise, reject) => {
                undefinedLink.onload = resolvePromise;
                undefinedLink.onerror = reject;
            });

            return {
                registeredOnImport,
                sharedConstructor,
                marker: divider.classList.contains('ltc-divider'),
                styled: style?.textContent.includes('.ltc-divider') ?? false,
                allRegistered: expected.every(tag => customElements.get(tag)),
                themeLoaded: [...document.styleSheets].some(sheet =>
                    sheet.href?.endsWith('/dist/css/theme/lattice-dark.css')
                ),
                undefinedLoaded: [...document.styleSheets].some(sheet =>
                    sheet.href?.endsWith('/dist/css/theme/undefined.css')
                ),
            };
        });
        assert.deepEqual(esm, {
            registeredOnImport: false,
            sharedConstructor: true,
            marker: true,
            styled: true,
            allRegistered: true,
            themeLoaded: true,
            undefinedLoaded: true,
        });

        for (const filename of ['lattice.js', 'lattice.min.js']) {
            const page = await browser.newPage();
            await page.goto(origin);
            await page.addScriptTag({ url: `${origin}/dist/${filename}` });
            assert.equal(
                await page.evaluate(() => Boolean(customElements.get('ltc-button'))),
                true,
                `${filename} did not register components`
            );
            await page.close();
        }

        const ssrPage = await browser.newPage();
        await ssrPage.goto(`${origin}/ssr`);
        await ssrPage.evaluate(() => {
            const input = document.querySelector('#ssr-email');
            const checkbox = document.querySelector('ltc-checkbox input');
            const details = document.querySelector('ltc-details > details');
            const button = document.querySelector('ltc-button > button');
            input.focus();
            input.value = 'ada@example.com';
            checkbox.click();
            details.open = true;
            window.__ssrRefs = { input, checkbox, details, button };
        });
        await ssrPage.addScriptTag({ url: `${origin}/dist/lattice.js` });
        const ssr = await ssrPage.evaluate(async () => {
            await new Promise(resolvePromise => {
                requestAnimationFrame(() => resolvePromise());
            });
            const refs = window.__ssrRefs;
            const field = document.querySelector('ltc-input');
            const check = document.querySelector('ltc-checkbox');
            const details = document.querySelector('ltc-details');
            const button = document.querySelector('ltc-button');
            const formData = new FormData(document.querySelector('#ssr-form'));
            return {
                sameInput: field.querySelector('input') === refs.input,
                sameCheckbox: check.querySelector('input') === refs.checkbox,
                sameDetails: details.querySelector('details') === refs.details,
                sameButton: button.querySelector('button') === refs.button,
                focusPreserved: document.activeElement === refs.input,
                valuePreserved: field.value === 'ada@example.com',
                checkedPreserved: check.checked === true && check.hasAttribute('checked'),
                detailsOpenPreserved: details.open && details.hasAttribute('open'),
                formEmail: formData.get('email'),
                formSubscribe: formData.get('subscribe'),
            };
        });
        assert.deepEqual(ssr, {
            sameInput: true,
            sameCheckbox: true,
            sameDetails: true,
            sameButton: true,
            focusPreserved: true,
            valuePreserved: true,
            checkedPreserved: true,
            detailsOpenPreserved: true,
            formEmail: 'ada@example.com',
            formSubscribe: 'on',
        });
        await ssrPage.close();

        console.log(
            `[package:${values.browser}] browser ESM, theme, IIFE, `
            + 'and SSR hydration smoke tests passed'
        );
    } finally {
        await browser?.close();
        await new Promise(resolvePromise => {
            server.close(resolvePromise);
        });
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
