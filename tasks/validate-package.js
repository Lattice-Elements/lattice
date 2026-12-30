import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { discoverFiles as discover } from './discover.js';
import { createManifests } from './manifests.js';
import { createDeclarations } from './types/declarations.js';

const IMPORT_PATTERN = /(?:from\s*|import\s*(?:\(\s*)?)["']([^"']+)["']/g;
const TEXT_ASSET_IMPORT_PATTERN = /from\s*["'][^"']+\.(?:css|html|svg)["']/;
const INSTALL_SCRIPTS = ['preinstall', 'install', 'postinstall'];
const NESTED_CSS_PATTERN = /&/;
const NESTED_CSS_STRING_PATTERN = /\\n\s*&[[:.>\s]/;
const THEMES = [
    'colors.css',
    'colors-light.css',
    'geometry.css',
    'lattice-dark.css',
    'lattice-light.css',
    'transitions.css',
    'typography.css',
    'undefined.css',
];

async function exists(path) {
    try {
        await access(path);
        return true;
    } catch {
        return false;
    }
}

function exportTargets(manifest) {
    return Object.entries(manifest.exports).flatMap(([name, target]) => (
        typeof target === 'string'
            ? [[name, target]]
            : Object.values(target).map(path => [name, path])
    ));
}

async function validateDeclarations() {
    const declarations = await createDeclarations();
    for (const [path, source] of declarations) {
        const target = `dist/esm/${path}`;
        assert(await exists(target), `Missing declarations: ${target}`);
        assert.equal(await readFile(target, 'utf8'), source, `Outdated: ${target}`);
    }
    return declarations.size;
}

async function validateManifests(manifest) {
    assert(
        await exists(manifest.customElements),
        `Missing customElements manifest: ${manifest.customElements}`
    );
    assert(
        await exists(manifest['web-types']),
        `Missing web-types manifest: ${manifest['web-types']}`
    );
    const manifests = await createManifests();
    for (const [filename, source] of manifests) {
        const target = `dist/${filename}`;
        assert(await exists(target), `Missing manifest: ${target}`);
        assert.equal(await readFile(target, 'utf8'), source, `Outdated: ${target}`);
    }
    return manifests.size;
}

function validateModuleImports(path, source) {
    assert(
        !TEXT_ASSET_IMPORT_PATTERN.test(source),
        `${path} contains a runtime text-asset import`
    );
    for (const [, specifier] of source.matchAll(IMPORT_PATTERN)) {
        if (!specifier.startsWith('.')) continue;
        assert(
            specifier.endsWith('.js'),
            `${path} has a relative import without a .js extension: ${specifier}`
        );
    }
}

async function validateFlatStyles(modules) {
    const stylesheets = [
        'dist/css/components.css',
        ...THEMES.map(theme => `dist/css/theme/${theme}`),
    ];
    for (const path of stylesheets) {
        const css = await readFile(path, 'utf8');
        assert(!NESTED_CSS_PATTERN.test(css), `${path} ships nested CSS`);
    }
    for (const path of modules) {
        const source = await readFile(path, 'utf8');
        assert(!NESTED_CSS_STRING_PATTERN.test(source), `${path} ships nested CSS`);
    }
}

function validateSupplyChain(manifest) {
    assert.equal(
        manifest.publishConfig?.provenance,
        true,
        'publishConfig.provenance must be true'
    );
    const scripts = manifest.scripts ?? {};
    for (const name of INSTALL_SCRIPTS) {
        assert(
            !(name in scripts),
            `Package must not define lifecycle install script: ${name}`
        );
    }
}

export async function validatePackage() {
    const manifest = JSON.parse(await readFile('package.json', 'utf8'));
    for (const [name, target] of exportTargets(manifest)) {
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

    for (const path of await discover('dist/esm', '.js'))
        validateModuleImports(path, await readFile(path, 'utf8'));

    for (const theme of THEMES)
        assert(await exists(`dist/css/theme/${theme}`), `Missing theme: ${theme}`);

    assert(await exists('dist/css/components.css'), 'Missing dist/css/components.css');
    await validateFlatStyles(await discover('dist/esm', '.js'));

    assert(!await exists('dist/css/index.css'), 'Obsolete dist/css/index.css exists');
    assert.deepEqual(
        manifest.files,
        ['dist'],
        'Only dist should be explicitly published'
    );
    assert(
        exportTargets(manifest).every(([, target]) => !target.startsWith('./src/')),
        'Package exports must not target source files'
    );
    validateSupplyChain(manifest);

    const declarationCount = await validateDeclarations();
    const manifestCount = await validateManifests(manifest);

    console.log(
        `[package] validated ${generatedModules.length} ESM modules, `
        + `${declarationCount} type declarations, and ${manifestCount} manifests`
    );
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
    validatePackage().catch(error => {
        console.error(error);
        process.exitCode = 1;
    });
}
