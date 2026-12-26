import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { withBrowser } from './browser.js';
import { loadComponentDocs } from './docs/components.js';
import { propertyNameOf } from './types/componentDeclaration.js';
import { loadLattice } from './types/publicMembers.js';

const run = promisify(execFile);
const PROJECT = 'test/types/tsconfig.json';
const COMPILER = 'node_modules/typescript/bin/tsc';
const RESOLUTIONS = [
    ['--module', 'esnext', '--moduleResolution', 'bundler'],
    ['--module', 'nodenext', '--moduleResolution', 'nodenext'],
];
const EXPORTS_DIRECTORY = 'build/types';
const NULLABLE_PATTERN = /\bnull\b/;

async function compile(args) {
    try {
        await run(process.execPath, [COMPILER, ...args]);
    } catch (error) {
        throw new Error(error.stdout || error.message, { cause: error });
    }
}

async function testConsumer() {
    for (const resolution of RESOLUTIONS) await compile(['-p', PROJECT, ...resolution]);
}

async function testExports() {
    const names = Object.keys(await loadLattice()).sort();
    const path = `${EXPORTS_DIRECTORY}/exports.ts`;
    await mkdir(EXPORTS_DIRECTORY, { recursive: true });
    try {
        await writeFile(path, [
            `import { ${names.join(', ')} } from '@lattice-elements/lattice';`,
            `export const values = [${names.join(', ')}];`,
        ].join('\n'));
        await compile([
            '--strict', '--noEmit', '--target', 'es2022', '--types', '',
            ...RESOLUTIONS[0], path,
        ]);
    } finally {
        await rm(EXPORTS_DIRECTORY, { recursive: true, force: true });
    }
}

function documentedProperties(docs) {
    return docs.flatMap(({ tag, properties }) => properties.map(property => ({
        tag,
        name: propertyNameOf(property),
        nullable: NULLABLE_PATTERN.test(property.type),
    })));
}

async function testInitialValues() {
    const properties = documentedProperties(await loadComponentDocs());
    const undeclaredNulls = await withBrowser(
        { source: 'import "./src/all.js";' },
        page => page.evaluate(candidates => candidates
            .filter(({ tag, name, nullable }) => {
                const element = document.createElement(tag);
                document.body.append(element);
                const value = element[name];
                element.remove();
                return value === null && !nullable;
            })
            .map(({ tag, name }) => `${tag}.${name}`), properties)
    );
    assert.deepEqual(
        undeclaredNulls,
        [],
        'Nullable properties need null in their @prop type'
    );
}

async function main() {
    await testConsumer();
    await testExports();
    await testInitialValues();
    console.log('[types] declarations match the package exports and components');
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
