import { readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import { textAssetLoaders } from './esbuild.js';

const relativeJavaScriptPlugin = {
    name: 'external-relative-javascript',
    setup(build) {
        build.onResolve({ filter: /\.js$/ }, args => {
            if (args.kind !== 'entry-point' && args.path.startsWith('.'))
                return { path: args.path, external: true };
        });
    }
};

async function discoverJavaScript(directory) {
    const files = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const path = `${directory}/${entry.name}`;
        if (entry.isDirectory()) files.push(...await discoverJavaScript(path));
        else if (entry.isFile() && path.endsWith('.js')) files.push(path);
    }
    return files.sort();
}

async function buildIife({ minify, outdir, filename }) {
    await esbuild.build({
        entryPoints: ['src/all.js'],
        bundle: true,
        outfile: `${outdir}/${filename}`,
        format: 'iife',
        sourcemap: true,
        sourcesContent: true,
        minify,
        target: ['es2020'],
        loader: textAssetLoaders
    });
}

async function buildEsm({ outdir }) {
    await esbuild.build({
        entryPoints: await discoverJavaScript('src'),
        outdir: `${outdir}/esm`,
        outbase: 'src',
        entryNames: '[dir]/[name]',
        bundle: true,
        format: 'esm',
        platform: 'browser',
        sourcemap: true,
        sourcesContent: true,
        target: ['es2020'],
        loader: textAssetLoaders,
        plugins: [relativeJavaScriptPlugin]
    });
}

async function buildThemes({ minify, outdir }) {
    await esbuild.build({
        entryPoints: [
            'src/theme/colors.css',
            'src/theme/geometry.css',
            'src/theme/lattice-dark.css',
            'src/theme/transitions.css',
            'src/theme/typography.css',
        ],
        bundle: true,
        outdir: `${outdir}/css/theme`,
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
        buildThemes({ minify: true, outdir }),
    ]);
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
    buildDistribution().catch(err => {
        console.error(err);
        process.exitCode = 1;
    });
}
