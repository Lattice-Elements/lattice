import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'node:http';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { textAssetLoaders } from './esbuild.js';

export async function discover(directory, suffix) {
    const files = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const path = resolve(directory, entry.name);
        if (entry.isDirectory()) files.push(...await discover(path, suffix));
        else if (entry.isFile() && entry.name.endsWith(suffix)) files.push(path);
    }
    return files.sort();
}

export async function withBrowser({ source, plugins = [], staticFiles = {}, timeout = 120_000 }, run) {
    const bundle = await build({
        stdin: { contents: source, resolveDir: process.cwd(), sourcefile: 'runner.js' },
        bundle: true,
        write: false,
        format: 'iife',
        banner: { js: '"use strict";' },
        target: 'es2020',
        loader: textAssetLoaders,
        plugins
    });
    // Extra URL -> file mappings served alongside the runner.
    const staticContents = new Map();
    for (const [url, file] of Object.entries(staticFiles)) {
        staticContents.set(url, await readFile(resolve(file), 'utf8'));
    }
    const server = createServer((request, response) => {
        if (staticContents.has(request.url)) {
            response.setHeader('Content-Type', 'text/javascript');
            response.end(staticContents.get(request.url));
        } else if (request.url === '/runner.js') {
            response.setHeader('Content-Type', 'text/javascript');
            response.end(bundle.outputFiles[0].text);
        } else if (request.url === '/') {
            response.setHeader('Content-Type', 'text/html');
            response.end('<!doctype html><html><head><title>Lattice runner</title></head><body><script src="/runner.js"></script></body></html>');
        } else {
            response.writeHead(404).end();
        }
    });
    let browser;
    let timer;
    try {
        await new Promise((resolve, reject) => {
            server.once('error', reject);
            server.listen(0, '127.0.0.1', resolve);
        });
        browser = await chromium.launch();
        const page = await browser.newPage();
        return await Promise.race([
            new Promise((_, reject) => {
                page.on('pageerror', reject);
                page.on('crash', () => reject(new Error('Browser page crashed')));
                timer = setTimeout(() => reject(new Error(`Browser runner timed out after ${timeout} ms`)), timeout);
            }),
            (async () => {
                await page.goto(`http://127.0.0.1:${server.address().port}`);
                return await run(page);
            })()
        ]);
    } finally {
        clearTimeout(timer);
        await browser?.close();
        await new Promise(resolve => server.close(resolve));
    }
}
