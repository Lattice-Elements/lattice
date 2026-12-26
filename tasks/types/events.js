import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { discoverFiles } from '../discover.js';

const EMIT_PATTERN = /\bemit\(([^;]*)/g;
const EVENT_NAME_PATTERN = /'(ltc-[\w-]+)'/g;
const DECLARED_EVENT_PATTERN = /^ {4}'(ltc-[\w-]+)':/gm;

function captures(source, pattern) {
    return [...source.matchAll(pattern)].map(match => match[1]);
}

async function readSources() {
    const paths = await discoverFiles('src', '.js');
    const sources = await Promise.all(paths.map(path => readFile(path, 'utf8')));
    return sources.join('\n');
}

export async function assertDeclaredEvents(typesPath) {
    const types = await readFile(typesPath, 'utf8');
    const declared = new Set(captures(types, DECLARED_EVENT_PATTERN));
    const source = await readSources();
    const literals = new Set(captures(source, EVENT_NAME_PATTERN));
    const emitted = captures(source, EMIT_PATTERN)
        .flatMap(args => captures(args, EVENT_NAME_PATTERN));

    for (const name of emitted)
        assert(declared.has(name), `${name} is emitted but missing from ${typesPath}`);
    for (const name of declared)
        assert(literals.has(name), `${name} is in ${typesPath} but never emitted`);
}
