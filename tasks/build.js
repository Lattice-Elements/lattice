import { fileURLToPath } from 'url';
import esbuild from 'esbuild';

async function buildJs({ minify, outdir }) {
    await esbuild.build({
        entryPoints: ['src/index.js'],
        bundle: true,
        outfile: `${outdir}/index.js`,
        format: 'iife',
        sourcemap: 'inline',
        sourcesContent: true,
        minify,
        target: ['es2020'],
        loader: {
            '.html': 'text',
            '.css': 'text',
            '.svg': 'text',
        }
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
    build({ minify: false }).catch(err => {
        console.error(err);
        process.exit(1);
    });
}
