import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadComponentDocs } from './components.js';

const SOURCE_DIR = 'src';
const EMIT_CALL_PATTERN = /emit\([^;]*/g;
const LATTICE_EVENT_PATTERN = /'(ltc-[a-z-]+)'/g;
const SOURCE_DETAIL_PATTERN = /source/;

async function sourceFiles() {
    const entries = await readdir(SOURCE_DIR, { recursive: true });
    return entries.filter(entry => entry.endsWith('.js'));
}

function eventNamesIn(source) {
    const calls = [...source.matchAll(EMIT_CALL_PATTERN)].map(([call]) => call);
    return calls.flatMap(call => (
        [...call.matchAll(LATTICE_EVENT_PATTERN)].map(([, name]) => name)
    ));
}

async function emittedEventNames() {
    const names = new Set();
    for (const file of await sourceFiles()) {
        const source = await readFile(join(SOURCE_DIR, file), 'utf8');
        for (const name of eventNamesIn(source)) names.add(name);
    }
    return names;
}

async function documentedEventNames() {
    const docs = await loadComponentDocs();
    return new Set(docs.flatMap(doc => doc.events.map(event => event.name)));
}

async function checkEmittedEventsAreDocumented() {
    const documented = await documentedEventNames();
    const undocumented = [...await emittedEventNames()]
        .filter(name => !documented.has(name));
    assert.deepEqual(undocumented, [], 'Emitted events without an @event doc');
}

async function checkEventsSection({ page, base }) {
    await page.goto(`${base}/lattice/dialog`);
    const item = page.locator('#events + .api-list .api-item', {
        hasText: 'ltc-request-close',
    });
    assert.equal(await item.count(), 1);
    assert.match(await item.locator('.api-detail').textContent(), SOURCE_DETAIL_PATTERN);
}

export async function checkEventDocumentation(ctx) {
    await checkEmittedEventsAreDocumented();
    await checkEventsSection(ctx);
}
