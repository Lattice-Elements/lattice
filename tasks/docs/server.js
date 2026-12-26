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

export async function startDocsServer({ root = resolve('build/docs'), port = 0 } = {}) {
    const serverRoot = resolve(root);
    const server = createServer(async (request, response) => {
        try {
            const pathname = new URL(request.url, 'http://localhost').pathname
                .replace(BASE_PATH_PATTERN, '/');
            const path = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
            const file = resolve(serverRoot, `.${path}`);
            if (!file.startsWith(serverRoot + sep)) {
                response.writeHead(403).end();
                return;
            }
            const content = await readFile(file);
            const contentType = MIME_TYPES[extname(file)]
                || 'application/octet-stream';
            response.setHeader('Content-Type', contentType);
            response.end(content);
        } catch {
            response.writeHead(404).end();
        }
    });
    await new Promise(done => {
        server.listen(port, '127.0.0.1', done);
    });
    return { server, base: `http://127.0.0.1:${server.address().port}` };
}
