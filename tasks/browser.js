import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'node:http';
import { build } from 'esbuild';
import { chromium, firefox, webkit } from 'playwright';
import { discoverFiles } from './discover.js';
import { flatCssPlugin, textAssetLoaders } from './esbuild.js';

const RUNNER_HTML = '<!doctype html><html><head><title>Lattice runner</title>'
    + '</head><body><script src="/runner.js"></script></body></html>';

export const BROWSERS = Object.freeze({ chromium, firefox, webkit });
export const BROWSER_NAMES = Object.freeze(Object.keys(BROWSERS));

export function getBrowserType(name = 'chromium') {
    const browserType = BROWSERS[name];
    if (browserType) return browserType;
    throw new Error(
        `Unknown browser "${name}". Expected one of: ${BROWSER_NAMES.join(', ')}`
    );
}

export function discover(directory, suffix) {
    return discoverFiles(resolve(directory), suffix);
}

async function bundleRunner(source, plugins) {
    const bundle = await build({
        stdin: { contents: source, resolveDir: process.cwd(), sourcefile: 'runner.js' },
        bundle: true,
        write: false,
        format: 'iife',
        banner: { js: '"use strict";' },
        target: 'es2022',
        loader: textAssetLoaders,
        plugins: [flatCssPlugin, ...plugins]
    });
    return bundle.outputFiles[0].text;
}

async function createRoutes(runner, staticFiles) {
    const routes = new Map([
        ['/runner.js', { type: 'text/javascript', body: runner }],
        ['/', { type: 'text/html', body: RUNNER_HTML }],
    ]);
    for (const [url, file] of Object.entries(staticFiles)) {
        const body = await readFile(resolve(file), 'utf8');
        routes.set(url, { type: 'text/javascript', body });
    }
    return routes;
}

function createRunnerServer(routes) {
    return createServer((request, response) => {
        const route = routes.get(request.url);
        if (!route) return response.writeHead(404).end();
        response.setHeader('Content-Type', route.type);
        response.end(route.body);
    });
}

function listen(server) {
    return new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(0, '127.0.0.1', resolve);
    });
}

function pageFailure(page, timeout, onTimer) {
    return new Promise((_, reject) => {
        page.on('pageerror', reject);
        page.on('crash', () => reject(new Error('Browser page crashed')));
        onTimer(setTimeout(() => {
            reject(new Error(`Browser runner timed out after ${timeout} ms`));
        }, timeout));
    });
}

export async function withBrowser(options, run) {
    const {
        source,
        plugins = [],
        staticFiles = {},
        timeout = 120_000,
        browser: browserName = 'chromium',
    } = options;
    const browserType = getBrowserType(browserName);
    const runner = await bundleRunner(source, plugins);
    const server = createRunnerServer(await createRoutes(runner, staticFiles));
    let browser;
    let timer;
    try {
        await listen(server);
        browser = await browserType.launch();
        const page = await browser.newPage();
        return await Promise.race([
            pageFailure(page, timeout, value => { timer = value; }),
            (async () => {
                await page.goto(`http://127.0.0.1:${server.address().port}`);
                return await run(page);
            })()
        ]);
    } finally {
        clearTimeout(timer);
        await browser?.close();
        await new Promise(resolve => {
            server.close(resolve);
        });
    }
}
