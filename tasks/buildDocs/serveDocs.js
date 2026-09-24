import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

// Serves the built docs site out of build/docs/ (run `npm run build:docs` first).
// The /lattice/ prefix is stripped like in tasks/buildDocs/test.js, so a local
// preview matches GitHub Pages project-site hosting.
const { values } = parseArgs({
    options: { port: { type: 'string', default: '8081' } },
});
const port = Number(values.port);

const root = resolve('build/docs');

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.txt': 'text/plain',
};

const server = createServer(async (request, response) => {
    try {
        const pathname = new URL(request.url, 'http://localhost').pathname
            .replace(/^\/lattice\//, '/');
        const path = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
        const file = resolve(root, `.${path}`);
        if (!file.startsWith(root + sep)) {
            response.writeHead(403).end();
            return;
        }
        const content = await readFile(file);
        const contentType = MIME_TYPES[extname(file)] || 'application/octet-stream';
        response.setHeader('Content-Type', contentType);
        response.end(content);
    } catch {
        response.writeHead(404).end('Not found');
    }
});

server.listen(port, '127.0.0.1', () => {
    console.log(`[docs] http://127.0.0.1:${port}`);
});
