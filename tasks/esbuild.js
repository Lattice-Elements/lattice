// Shared esbuild configuration for the lattice task scripts.
//
// Component sources import .html/.css/.svg files as text (template,
// styles, icons), so every bundle that touches src/ needs the same
// loader map and the flat CSS plugin. Import these instead of copying them.
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { transform } from 'esbuild';

const CSS_PATTERN = /\.css$/;
const SOURCE_DIRECTORY = resolve('src') + sep;

export const textAssetLoaders = {
    '.html': 'text',
    '.css': 'text',
    '.svg': 'text',
};

export const flatCssSupport = { nesting: false, 'is-pseudo-class': false };

export function flattenCss(css, sourcefile) {
    return transform(css, { loader: 'css', supported: flatCssSupport, sourcefile });
}

export const flatCssPlugin = {
    name: 'lattice-flat-css',
    setup(build) {
        build.onLoad({ filter: CSS_PATTERN }, async args => {
            if (!args.path.startsWith(SOURCE_DIRECTORY)) return undefined;
            const css = await readFile(args.path, 'utf8');
            const { code } = await flattenCss(css, args.path);
            return { contents: code, loader: 'text' };
        });
    }
};
