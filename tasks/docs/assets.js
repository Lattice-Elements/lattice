/**
 * Copy the docs site's static assets into build/docs: icons, highlight.js
 * themes and license, the docs stylesheet, benchmark results, and each
 * component's example data (docs/_examples/<slug>/data/, served at
 * assets/examples/<slug>/).
 */

import { existsSync } from 'node:fs';
import { copyFile, cp, readdir, rm } from 'node:fs/promises';

const CNAME_SOURCE = 'docs/CNAME';
const CNAME_DEST = 'build/docs/CNAME';
const NOJEKYLL_SOURCE = 'docs/.nojekyll';
const NOJEKYLL_DEST = 'build/docs/.nojekyll';
const CAPACITY_RESULTS_SOURCE = 'docs/_data/capacity-results.json';
const CAPACITY_RESULTS_DEST = 'build/docs/assets/capacity-results.json';
const HIGHLIGHT_LICENSE_SOURCE = 'node_modules/highlight.js/LICENSE';
const HIGHLIGHT_LICENSE_DEST = 'build/docs/assets/highlightjs-LICENSE.txt';
const HIGHLIGHT_THEMES = ['github-dark', 'github'];
const DOCS_STYLESHEET_SOURCE = 'docs/_styles/docs.css';
const DOCS_STYLESHEET_DEST = 'build/docs/assets/docs.css';
const ICONS_SOURCE = 'node_modules/lucide-static/icons';
const ICONS_DEST = 'build/docs/assets/icons';
const EXAMPLES_SOURCE = 'docs/_examples';
const EXAMPLE_DATA_DEST = 'build/docs/assets/examples';

async function copyIcons() {
    await rm(ICONS_DEST, { recursive: true, force: true });
    await cp(ICONS_SOURCE, ICONS_DEST, { recursive: true });
}

async function copyExampleData() {
    await rm(EXAMPLE_DATA_DEST, { recursive: true, force: true });
    const entries = await readdir(EXAMPLES_SOURCE, { withFileTypes: true });
    for (const entry of entries) {
        const source = `${EXAMPLES_SOURCE}/${entry.name}/data`;
        if (!entry.isDirectory() || !existsSync(source)) continue;
        await cp(source, `${EXAMPLE_DATA_DEST}/${entry.name}`, { recursive: true });
    }
}

async function copyCapacityResults() {
    await rm(CAPACITY_RESULTS_DEST, { force: true });
    try {
        await copyFile(CAPACITY_RESULTS_SOURCE, CAPACITY_RESULTS_DEST);
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        console.warn(`[docs] ${CAPACITY_RESULTS_SOURCE} is missing; `
            + 'benchmark charts will be unavailable');
    }
}

async function copyHighlightLicense() {
    await copyFile(HIGHLIGHT_LICENSE_SOURCE, HIGHLIGHT_LICENSE_DEST);
}

async function copyHighlightThemes() {
    await Promise.all(HIGHLIGHT_THEMES.map(theme => copyFile(
        `node_modules/highlight.js/styles/${theme}.css`,
        `build/docs/assets/highlightjs-${theme}.css`,
    )));
}

async function copyDocsStylesheet() {
    await copyFile(DOCS_STYLESHEET_SOURCE, DOCS_STYLESHEET_DEST);
}

async function copyExtras() {
    await copyFile(CNAME_SOURCE, CNAME_DEST);
    await copyFile(NOJEKYLL_SOURCE, NOJEKYLL_DEST);
}

export async function copyStaticAssets() {
    await copyCapacityResults();
    await copyHighlightLicense();
    await copyHighlightThemes();
    await copyDocsStylesheet();
    await copyExtras();
    await copyIcons();
    await copyExampleData();
}
