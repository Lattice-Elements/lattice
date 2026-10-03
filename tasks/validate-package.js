import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

async function discover(directory, suffix) {
    const files = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const path = `${directory}/${entry.name}`;
        if (entry.isDirectory()) files.push(...await discover(path, suffix));
        else if (entry.isFile() && path.endsWith(suffix)) files.push(path);
    }
    return files.sort();
}

async function exists(path) {
    try {
        await access(path);
        return true;
    } catch {
        return false;
    }
}

export async function validatePackage() {
    const manifest = JSON.parse(await readFile('package.json', 'utf8'));
    for (const [name, target] of Object.entries(manifest.exports)) {
        if (name.includes('*')) continue;
        assert(await exists(target), `Missing export target ${name}: ${target}`);
    }

    const sourceModules = (await discover('src', '.js'))
        .map(path => path.slice('src/'.length));
    const generatedModules = (await discover('dist/esm', '.js'))
        .map(path => path.slice('dist/esm/'.length));
    assert.deepEqual(
        generatedModules,
        sourceModules,
        'Generated ESM inventory does not mirror src/**/*.js'
    );

    const importPattern = /(?:from\s*|import\s*(?:\(\s*)?)["']([^"']+)["']/g;
    for (const path of await discover('dist/esm', '.js')) {
        const source = await readFile(path, 'utf8');
        assert(
            !/from\s*["'][^"']+\.(?:css|html|svg)["']/.test(source),
            `${path} contains a runtime text-asset import`
        );
        for (const [, specifier] of source.matchAll(importPattern)) {
            if (!specifier.startsWith('.')) continue;
            assert(
                specifier.endsWith('.js'),
                `${path} has a relative import without a .js extension: ${specifier}`
            );
        }
    }

    for (const theme of [
        'colors.css',
        'geometry.css',
        'lattice-dark.css',
        'transitions.css',
        'typography.css',
    ]) assert(await exists(`dist/css/theme/${theme}`), `Missing theme: ${theme}`);

    assert(!await exists('dist/css/index.css'), 'Obsolete dist/css/index.css exists');
    assert.deepEqual(manifest.files, ['dist'], 'Only dist should be explicitly published');
    assert(
        Object.values(manifest.exports).every(target => !target.startsWith('./src/')),
        'Package exports must not target source files'
    );

    console.log(`[package] validated ${generatedModules.length} ESM modules`);
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
    validatePackage().catch(error => {
        console.error(error);
        process.exitCode = 1;
    });
}
