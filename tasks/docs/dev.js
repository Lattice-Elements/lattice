import { watch } from 'node:fs/promises';
import { join } from 'node:path';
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
let changedPath = null;

async function rebuild() {
    if (rebuilding) {
        rebuildQueued = true;
        return;
    }

    rebuilding = true;
    do {
        rebuildQueued = false;
        console.log(`[docs] ${changedPath} changed, rebuilding`);
        try {
            await buildDocs();
        } catch (error) {
            console.error('[docs] rebuild failed');
            console.error(error);
        }
    } while (rebuildQueued);
    rebuilding = false;
}

function scheduleRebuild(path, change) {
    changedPath = join(path, change.filename ?? '');
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(rebuild, 150);
}

async function watchPath(path) {
    try {
        const changes = watch(path, { recursive: true });
        for await (const change of changes)
            scheduleRebuild(path, change);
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
