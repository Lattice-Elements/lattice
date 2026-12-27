/**
 * Build the static docs site.
 *
 * For every entry in docs/_pages/pages.json, plus one derived page per
 * component in the `components` export of src/index.js, this script:
 *   1. Loads the page fragment (docs/_pages/<slug>.html) or renders it
 *      from the component's JSDoc.
 *   2. Derives a table of contents from its <h2>/<h3> headings.
 *   3. Syntax-highlights its code blocks with highlight.js (at build time).
 *   4. Upgrades playground placeholders with a live-preview shell.
 *   5. Wraps the result in docs/_layout.html with navigation.
 *
 * Afterwards it bundles the client-side highlighter and docs chrome
 * script, copies the highlight.js theme and license, and keeps a
 * deployable copy of the component library inside build/docs/assets,
 * since GitHub Pages cannot serve the sibling dist/ directory.
 */

import { copyFile, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import hljs from 'highlight.js/lib/core';
import xml from 'highlight.js/lib/languages/xml';
import bash from 'highlight.js/lib/languages/bash';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';

import { build } from '../build.js';
import { textAssetLoaders } from '../esbuild.js';
import { renderBundleSizesHtml } from './bundleSizes.js';
import { loadComponentPages } from './components.js';
import { buildLlmsDocs } from './llms.js';
import { escapeHtml, renderPreviewShell } from './templates/html.js';
import { renderCodePanel } from './templates/codePanel.js';
import { buildNavigation } from './templates/navigation.js';
import {
    renderPagination,
} from './templates/pagination.js';
import {
    renderTableOfContents,
} from './templates/tableOfContents.js';

const PAGES_INDEX_PATH = 'docs/_pages/pages.json';
const PACKAGE_JSON_PATH = 'package.json';
const LAYOUT_PATH = 'docs/_layout.html';
const PAGE_FRAGMENT_PATH = (slug) => `docs/_pages/${slug}.html`;
const OUTPUT_PAGE_PATH = (slug) => `build/docs/${slug}.html`;

const OUTPUT_DIR = 'build/docs';
const NOJEKYLL_SOURCE = 'docs/.nojekyll';
const NOJEKYLL_DEST = 'build/docs/.nojekyll';

const HIGHLIGHT_ENTRYPOINT = 'docs/_scripts/highlight.js';
const HIGHLIGHT_OUTFILE = 'build/docs/assets/highlight.js';
const DOCS_SCRIPT_ENTRYPOINT = 'docs/_scripts/docs.js';
const DOCS_SCRIPT_OUTFILE = 'build/docs/assets/docs.js';
const CAPACITY_SCRIPT_ENTRYPOINT = 'docs/_scripts/capacity.js';
const CAPACITY_SCRIPT_OUTFILE = 'build/docs/assets/capacity.js';
const CAPACITY_RESULTS_SOURCE = 'docs/_data/capacity-results.json';
const CAPACITY_RESULTS_DEST = 'build/docs/assets/capacity-results.json';
const HIGHLIGHT_LICENSE_SOURCE = 'node_modules/highlight.js/LICENSE';
const HIGHLIGHT_LICENSE_DEST = 'build/docs/assets/highlightjs-LICENSE.txt';
const HIGHLIGHT_THEMES = ['github-dark', 'github'];
const DOCS_STYLESHEET_SOURCE = 'docs/_styles/docs.css';
const DOCS_STYLESHEET_DEST = 'build/docs/assets/docs.css';
const COMPONENT_SNAPSHOT_OUTDIR = 'build/docs/assets/components';
const COMPONENTS_SCRIPT_ENTRYPOINT = 'docs/_scripts/components.js';
const COMPONENTS_SCRIPT_OUTFILE = 'build/docs/assets/lattice.js';
const ICONS_SOURCE = 'node_modules/lucide-static/icons';
const ICONS_DEST = 'build/docs/assets/icons';

const HEADING_PATTERN = /<h([123])\s+id="([^"]+)">([^<]+)<\/h[123]>/g;
const CODE_BLOCK_PATTERN = new RegExp(
    '<pre(?:\\s+data-label="([^"]+)")?>\\s*<code class="language-([a-z]+)">'
        + '([\\s\\S]*?)<\\/code>\\s*<\\/pre>',
    'g'
);
const LIVE_EXAMPLE_OPEN_TAG_PATTERN = new RegExp(
    '<ltc-playground\\s+class="example"\\s+data-playground="([a-z-]+)"'
        + '\\s+id="([^"]+)"\\s*>',
    'g'
);
const LAYOUT_PLACEHOLDER_PATTERN = /\{\{(\w+)}}/g;
const BUNDLE_SIZES_PLACEHOLDER = '{{bundleSizes}}';
const PAGE_SCRIPTS = {
    capacity: './assets/capacity.js',
};

const HTML_ENTITIES = {
    lt: '<',
    gt: '>',
    amp: '&',
    quot: '"',
    apos: '\'',
    '#39': '\'',
};

const ENTITY_PATTERN = /&(lt|gt|amp|quot|apos|#39);/g;

// highlight.js registers HTML under its XML grammar.
const HIGHLIGHT_LANGUAGE_NAMES = {
    html: 'xml',
    javascript: 'javascript',
    typescript: 'typescript',
    tsx: 'typescript',
    css: 'css',
    bash: 'bash',
    json: 'json',
};

hljs.registerLanguage('xml', xml);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);

function decodeHtmlEntities(value) {
    return value.replace(ENTITY_PATTERN, (_, entity) => HTML_ENTITIES[entity]);
}

function extractHeadings(htmlContent) {
    const matches = [...htmlContent.matchAll(HEADING_PATTERN)];
    return matches.map(([, level, id, title]) => ({
        id,
        title,
        level,
    }));
}

function buildTableOfContents(htmlContent) {
    const headings = extractHeadings(htmlContent);
    return renderTableOfContents(headings);
}

function highlightOneCodeBlock(label, language, escapedCode) {
    const highlightLanguage = HIGHLIGHT_LANGUAGE_NAMES[language];
    if (!highlightLanguage)
        throw new Error(`Unknown code language: ${language}`);

    const rawCode = decodeHtmlEntities(escapedCode);
    const highlightedCode = hljs
        .highlight(rawCode, { language: highlightLanguage })
        .value;

    return renderCodePanel({ language, highlightedCode, label });
}

function highlightCodeBlocks(htmlContent) {
    return htmlContent.replace(
        CODE_BLOCK_PATTERN,
        (_, label, language, escapedCode) => {
            return highlightOneCodeBlock(label, language, escapedCode);
        },
    );
}

function enhanceLiveExamples(htmlContent) {
    return htmlContent.replace(
        LIVE_EXAMPLE_OPEN_TAG_PATTERN,
        (openingTag, component, exampleId) => {
            const innerHtml = renderPreviewShell({ component, exampleId });
            return `${openingTag}${innerHtml}`;
        },
    );
}

function renderLayout(layoutHtml, values) {
    return layoutHtml.replace(LAYOUT_PLACEHOLDER_PATTERN, (_, key) => {
        if (!(key in values))
            throw new Error(`Unknown layout placeholder: ${key}`);
        return values[key];
    });
}

function renderPageScripts(scripts = []) {
    return scripts.map((name) => {
        const source = PAGE_SCRIPTS[name];
        if (!source) throw new Error(`Unknown page script: ${name}`);
        return `<script src="${source}" defer></script>`;
    }).join('\n    ');
}

async function buildPage(page, allPages, neighbors, layoutHtml, version, fragments) {
    const sourceContent = page.content
        ?? await readFile(PAGE_FRAGMENT_PATH(page.slug), 'utf8');
    const rawContent = sourceContent.includes(BUNDLE_SIZES_PLACEHOLDER)
        ? sourceContent.replaceAll(BUNDLE_SIZES_PLACEHOLDER, fragments.bundleSizes)
        : sourceContent;

    const tableOfContents = buildTableOfContents(rawContent);
    const withHighlightedCode = highlightCodeBlocks(rawContent);
    const withLiveExamples = enhanceLiveExamples(withHighlightedCode);
    const navigation = buildNavigation(allPages, page.slug);

    const layoutValues = {
        title: escapeHtml(page.title),
        description: escapeHtml(page.description),
        version: escapeHtml(version),
        navigation,
        content: withLiveExamples,
        toc: tableOfContents,
        pagination: renderPagination(neighbors),
        pageScripts: renderPageScripts(page.scripts),
    };

    const finalHtml = renderLayout(layoutHtml, layoutValues);

    await writeFile(OUTPUT_PAGE_PATH(page.slug), finalHtml);
}

async function buildAllPages() {
    await mkdir(OUTPUT_DIR, { recursive: true });
    const pkg = JSON.parse(await readFile(PACKAGE_JSON_PATH, 'utf8'));
    const staticPages = JSON.parse(await readFile(PAGES_INDEX_PATH, 'utf8'));
    const componentPages = await loadComponentPages();
    const componentDocs = componentPages.map((page) => page.doc);
    const bundleSizes = await renderBundleSizesHtml(componentDocs);
    const fragments = { bundleSizes };
    const pages = [...staticPages, ...componentPages];
    const layoutHtml = await readFile(LAYOUT_PATH, 'utf8');
    const builtPages = pages.filter((page) => !page.href);
    for (const [index, page] of builtPages.entries()) {
        const neighbors = {
            previousPage: builtPages[index - 1] ?? null,
            nextPage: builtPages[index + 1] ?? null,
        };
        await buildPage(page, pages, neighbors, layoutHtml, pkg.version, fragments);
    }

    const markdownCount = await buildLlmsDocs({
        outputDir: OUTPUT_DIR,
        staticPages,
        componentPages,
    });

    return { pageCount: builtPages.length, markdownCount };
}

async function bundleHighlightScript() {
    await esbuild.build({
        entryPoints: [HIGHLIGHT_ENTRYPOINT],
        outfile: HIGHLIGHT_OUTFILE,
        bundle: true,
        format: 'iife',
        minify: true,
        target: ['es2022'],
    });
}

async function bundleDocsScript() {
    await esbuild.build({
        entryPoints: [DOCS_SCRIPT_ENTRYPOINT],
        outfile: DOCS_SCRIPT_OUTFILE,
        bundle: true,
        format: 'iife',
        minify: true,
        target: ['es2022'],
    });
}

async function bundleCapacityScript() {
    await esbuild.build({
        entryPoints: [CAPACITY_SCRIPT_ENTRYPOINT],
        outfile: CAPACITY_SCRIPT_OUTFILE,
        bundle: true,
        format: 'iife',
        minify: true,
        target: ['es2022'],
    });
}

async function bundleComponentsScript() {
    await esbuild.build({
        entryPoints: [COMPONENTS_SCRIPT_ENTRYPOINT],
        outfile: COMPONENTS_SCRIPT_OUTFILE,
        bundle: true,
        format: 'iife',
        sourcemap: true,
        target: ['es2022'],
        loader: textAssetLoaders,
    });
}

async function copyIcons() {
    await rm(ICONS_DEST, { recursive: true, force: true });
    await cp(ICONS_SOURCE, ICONS_DEST, { recursive: true });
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

async function copyNoJekyll() {
    await copyFile(NOJEKYLL_SOURCE, NOJEKYLL_DEST);
}

async function snapshotComponentsForPages() {
    await build({ outdir: COMPONENT_SNAPSHOT_OUTDIR });
}

export async function buildDocs() {
    const { pageCount, markdownCount } = await buildAllPages();

    await bundleHighlightScript();
    await bundleDocsScript();
    await bundleCapacityScript();
    await copyCapacityResults();
    await copyHighlightLicense();
    await copyHighlightThemes();
    await copyDocsStylesheet();
    await copyNoJekyll();
    await snapshotComponentsForPages();
    await bundleComponentsScript();
    await copyIcons();

    console.log(
        `[docs] generated ${pageCount} HTML pages, ${markdownCount} Markdown pages, `
        + 'llms.txt, and local syntax highlighting'
    );
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
    buildDocs().catch(error => {
        console.error(error);
        process.exit(1);
    });
}
