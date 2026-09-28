import { fileURLToPath } from 'url';
import esbuild from 'esbuild';
import { textAssetLoaders } from './esbuild.js';

async function buildJs({ minify, outdir, filename = 'index.js' }) {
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

async function buildCss({ minify, outdir }) {
    await esbuild.build({
        entryPoints: ['src/index.css', 'src/theme/lattice-dark.css'],
        bundle: true,
        outdir: `${outdir}/css`,
        minify
    });
}

export async function build({ minify = false, outdir = 'dist' } = {}) {
    console.log('[build] building lattice');
    await buildJs({ minify, outdir });
    await buildCss({ minify, outdir });
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
    Promise.all([
        buildJs({ minify: false, outdir: 'dist', filename: 'lattice.js' }),
        buildJs({ minify: true, outdir: 'dist', filename: 'lattice.min.js' }),
        buildCss({ minify: true, outdir: 'dist' }),
    ]).catch(err => {
        console.error(err);
        process.exit(1);
    });
}
