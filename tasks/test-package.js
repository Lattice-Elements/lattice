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

async function serveFile(request, response) {
    if (request.url === '/') {
        response.setHeader('Content-Type', 'text/html');
        response.end('<!doctype html><html><head></head><body></body></html>');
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
                'ltc-card', 'ltc-checkbox', 'ltc-details', 'ltc-divider',
                'ltc-dropdown', 'ltc-icon', 'ltc-input', 'ltc-menu',
                'ltc-menu-item', 'ltc-option', 'ltc-popup', 'ltc-shadow',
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

        console.log(
            `[package:${values.browser}] browser ESM, theme, and IIFE smoke tests passed`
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
