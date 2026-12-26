/**
 * Static file server for the built docs site.
 *
 * Serves build/docs/ with the /lattice/ prefix stripped, so a local
 * preview matches GitHub Pages project-site hosting. Shared by the
 * docs preview task (serve.js) and the docs test task (test.js).
 */

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.md': 'text/markdown; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
};

const BASE_PATH_PATTERN = /^\/lattice\//;

async function tryReadFile(file) {
    try {
        return await readFile(file);
    } catch (error) {
        if (error.code === 'ENOENT' || error.code === 'EISDIR') return null;
        throw error;
    }
}

async function readDocsFile(serverRoot, pathname) {
    const requested = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
    const candidates = extname(requested)
        ? [requested]
        : [requested, `${requested}.html`];
    for (const candidate of candidates) {
        const file = resolve(serverRoot, `.${candidate}`);
        if (!file.startsWith(serverRoot + sep)) return { status: 403 };
        const content = await tryReadFile(file);
        if (content) return { status: 200, file, content };
    }
    return { status: 404 };
}

export async function startDocsServer({ root = resolve('build/docs'), port = 0 } = {}) {
    const serverRoot = resolve(root);
    const server = createServer(async (request, response) => {
        try {
            const pathname = new URL(request.url, 'http://localhost').pathname
                .replace(BASE_PATH_PATTERN, '/');
            const result = await readDocsFile(serverRoot, pathname);
            if (result.status !== 200) {
                response.writeHead(result.status).end();
                return;
            }
            const contentType = MIME_TYPES[extname(result.file)]
                || 'application/octet-stream';
            response.setHeader('Content-Type', contentType);
            response.end(result.content);
        } catch {
            response.writeHead(404).end();
        }
    });
    await new Promise(done => {
        server.listen(port, '127.0.0.1', done);
    });
    return { server, base: `http://127.0.0.1:${server.address().port}` };
}
