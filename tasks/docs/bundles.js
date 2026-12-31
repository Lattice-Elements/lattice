import esbuild from 'esbuild';
import { flatCssPlugin, textAssetLoaders } from '../esbuild.js';

const PAGE_SCRIPTS = [
    ['docs/_scripts/highlight.js', 'build/docs/assets/highlight.js'],
    ['docs/_scripts/docs.js', 'build/docs/assets/docs.js'],
    ['docs/_scripts/capacity.js', 'build/docs/assets/capacity.js'],
];

function bundlePageScript([entryPoint, outfile]) {
    return esbuild.build({
        entryPoints: [entryPoint],
        outfile,
        bundle: true,
        format: 'iife',
        minify: true,
        target: ['es2022'],
    });
}

export async function bundlePageScripts() {
    for (const script of PAGE_SCRIPTS) await bundlePageScript(script);
}

export async function bundleComponentsScript() {
    await esbuild.build({
        entryPoints: ['docs/_scripts/components.js'],
        outfile: 'build/docs/assets/lattice.js',
        bundle: true,
        format: 'iife',
        sourcemap: true,
        target: ['es2022'],
        loader: textAssetLoaders,
        plugins: [flatCssPlugin],
    });
}
