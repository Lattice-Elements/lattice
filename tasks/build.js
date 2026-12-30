import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import { discoverFiles } from './discover.js';
import { flatCssPlugin, flatCssSupport, textAssetLoaders } from './esbuild.js';
import { writeManifests } from './manifests.js';
import { writeDeclarations } from './types/declarations.js';

const JAVASCRIPT_PATTERN = /\.js$/;

const relativeJavaScriptPlugin = {
    name: 'external-relative-javascript',
    setup(build) {
        build.onResolve({ filter: JAVASCRIPT_PATTERN }, args => {
            if (args.kind !== 'entry-point' && args.path.startsWith('.'))
                return { path: args.path, external: true };
        });
    }
};

async function buildIife({ minify, outdir, filename }) {
    await esbuild.build({
        entryPoints: ['src/all.js'],
        bundle: true,
        outfile: `${outdir}/${filename}`,
        format: 'iife',
        sourcemap: true,
        sourcesContent: true,
        minify,
        target: ['es2022'],
        loader: textAssetLoaders,
        plugins: [flatCssPlugin]
    });
}

async function buildEsm({ outdir }) {
    await esbuild.build({
        entryPoints: await discoverFiles('src', '.js'),
        outdir: `${outdir}/esm`,
        outbase: 'src',
        entryNames: '[dir]/[name]',
        bundle: true,
        format: 'esm',
        platform: 'browser',
        sourcemap: true,
        sourcesContent: true,
        target: ['es2022'],
        loader: textAssetLoaders,
        plugins: [flatCssPlugin, relativeJavaScriptPlugin]
    });
}

const SHARED_COMPONENT_CSS = [
    'src/components/button/buttonSurface.css',
    'src/components/menu-item/item.css',
];

async function buildComponentStyles({ minify, outdir }) {
    const discovered = (await discoverFiles('src/components', '.css')).sort();
    const ordered = [...new Set([...SHARED_COMPONENT_CSS, ...discovered])];
    const parts = await Promise.all(ordered.map(path => readFile(path, 'utf8')));
    const slugs = [...new Set(discovered.map(path => path.split('/')[2]))];
    const hiddenRules = slugs
        .map(slug => `.ltc-${slug}[hidden] { display: none; }`)
        .join('\n');
    const source = [
        '@layer lattice.components, lattice.states;',
        `@layer lattice.components {\n${parts.join('\n')}\n}`,
        `@layer lattice.states {\n${hiddenRules}\n}`,
    ].join('\n');
    const { code } = await esbuild.transform(source, {
        loader: 'css',
        supported: flatCssSupport,
        minify
    });
    const target = `${outdir}/css/components.css`;
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, code);
}

async function buildThemes({ minify, outdir }) {
    await esbuild.build({
        entryPoints: [
            'src/theme/colors.css',
            'src/theme/colors-light.css',
            'src/theme/geometry.css',
            'src/theme/lattice-dark.css',
            'src/theme/lattice-light.css',
            'src/theme/transitions.css',
            'src/theme/typography.css',
            'src/theme/undefined.css',
        ],
        bundle: true,
        outdir: `${outdir}/css/theme`,
        supported: flatCssSupport,
        minify
    });
}

// Documentation snapshots need one registration bundle and the public themes.
export async function build({ minify = false, outdir = 'dist' } = {}) {
    console.log('[build] building lattice snapshot');
    await rm(outdir, { recursive: true, force: true });
    await Promise.all([
        buildIife({ minify, outdir, filename: 'index.js' }),
        buildThemes({ minify, outdir }),
    ]);
}

async function buildDistribution() {
    const outdir = 'dist';
    console.log('[build] building lattice distribution');
    await rm(outdir, { recursive: true, force: true });
    await Promise.all([
        buildIife({ minify: false, outdir, filename: 'lattice.js' }),
        buildIife({ minify: true, outdir, filename: 'lattice.min.js' }),
        buildEsm({ outdir }),
        writeDeclarations(`${outdir}/esm`),
        writeManifests(outdir),
        buildThemes({ minify: true, outdir }),
        buildComponentStyles({ minify: true, outdir }),
    ]);
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
    buildDistribution().catch(err => {
        console.error(err);
        process.exitCode = 1;
    });
}
