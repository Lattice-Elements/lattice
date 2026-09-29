import { watch } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { buildDocs } from './build.js';
import { startDocsServer } from './server.js';

const { values } = parseArgs({
    options: { port: { type: 'string', default: '8081' } },
});

const watchPaths = ['docs', 'src', 'tasks/docs', 'benchmark-results'];
let debounceTimer;
let rebuilding = false;
let rebuildQueued = false;

async function rebuild() {
    if (rebuilding) {
        rebuildQueued = true;
        return;
    }

    rebuilding = true;
    do {
        rebuildQueued = false;
        console.log('[docs] change detected, rebuilding');
        try {
            await buildDocs();
        } catch (error) {
            console.error('[docs] rebuild failed');
            console.error(error);
        }
    } while (rebuildQueued);
    rebuilding = false;
}

function scheduleRebuild() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(rebuild, 150);
}

async function watchPath(path) {
    try {
        for await (const _ of watch(path, { recursive: true }))
            scheduleRebuild();
    } catch (error) {
        console.error(`[docs] unable to watch ${path}`);
        console.error(error);
    }
}

await buildDocs();
const { base } = await startDocsServer({ port: Number(values.port) });
console.log(`[docs] ${base}`);
console.log(`[docs] watching ${watchPaths.join(', ')}`);

for (const path of watchPaths)
    watchPath(path);
