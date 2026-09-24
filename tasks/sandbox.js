import { createServer } from 'node:http';
import { readFile, watch } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import esbuild from 'esbuild';

// Serves sandbox/index.html plus in-memory bundles of current src/.
// Reuses the loader config from tasks/build.js and tasks/browser.js:
// .html/.css/.svg imports are bundled as text, so no new dependencies.
const { values } = parseArgs({
    options: { port: { type: 'string', default: '8080' } },
});
const port = Number(values.port);

// src/index.css only imports button/menu/menuItem styles, so the sandbox
// entry also pulls in the theme tokens plus the remaining component styles.
const cssEntry = `
@import "./src/theme/colors.css";
@import "./src/theme/geometry.css";
@import "./src/theme/transitions.css";
@import "./src/theme/typography.css";
@import "./src/index.css";
@import "./src/components/card/card.css";
@import "./src/components/divider/divider.css";
@import "./src/components/buttonGroup/buttonGroup.css";
`;

const cache = new Map();

async function rebuild() {
    const [js, css, dark] = await Promise.all([
        esbuild.build({
            entryPoints: ['src/index.js'],
            bundle: true,
            write: false,
            format: 'iife',
            target: ['es2020'],
            loader: { '.html': 'text', '.css': 'text', '.svg': 'text' },
        }),
        esbuild.build({
            stdin: {
                contents: cssEntry,
                resolveDir: process.cwd(),
                sourcefile: 'sandbox.css',
                loader: 'css'
            },
            bundle: true,
            write: false,
            loader: { '.svg': 'text' },
        }),
        esbuild.build({
            entryPoints: ['src/theme/lattice-dark.css'],
            bundle: true,
            write: false,
        }),
    ]);
    cache.set('/lattice.js', { type: 'text/javascript', body: js.outputFiles[0].text });
    cache.set('/lattice.css', { type: 'text/css', body: css.outputFiles[0].text });
    cache.set('/lattice-dark.css', { type: 'text/css', body: dark.outputFiles[0].text });
    console.log('[sandbox] rebuilt lattice bundle');
}

await rebuild();

// Rebuild on src/ edits (debounced); the page re-renders from the editor,
// so a browser refresh after the log line picks up component changes.
let timer;
(async () => {
    try {
        const watcher = watch('src', { recursive: true });
        for await (const _ of watcher) {
            clearTimeout(timer);
            timer = setTimeout(() => rebuild().catch(error => console.error(error)), 150);
        }
    } catch {
        // fs.watch recursive is best-effort; the server still works without it.
    }
})();

const server = createServer(async (request, response) => {
    try {
        if (request.url === '/' || request.url === '/index.html') {
            response.setHeader('Content-Type', 'text/html');
            response.end(await readFile('sandbox/index.html', 'utf8'));
        } else if (cache.has(request.url)) {
            const { type, body } = cache.get(request.url);
            response.setHeader('Content-Type', type);
            response.end(body);
        } else {
            response.writeHead(404).end('Not found');
        }
    } catch (error) {
        console.error(error);
        response.writeHead(500).end('Sandbox error');
    }
});

server.listen(port, '127.0.0.1', () => {
    console.log(`[sandbox] http://127.0.0.1:${port}`);
});
