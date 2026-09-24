/**
 * Build the static docs site.
 *
 * For every entry in docs/_pages/pages.json, plus one derived page per
 * component in the `components` export of src/index.js, this script:
 *   1. Loads the page fragment (docs/_pages/<slug>.html) or renders it
 *      from the component's JSDoc.
 *   2. Derives a table of contents from its <h2>/<h3> headings.
 *   3. Syntax-highlights its code blocks with Prism (at build time).
 *   4. Upgrades playground placeholders with a live-preview shell.
 *   5. Wraps the result in docs/_layout.html with nav + pagination.
 *
 * Afterwards it bundles the client-side highlighter and keeps a
 * deployable copy of the component library inside build/docs/assets,
 * since GitHub Pages cannot serve the sibling dist/ directory.
 */

import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import esbuild from 'esbuild';
import Prism from 'prismjs';
import 'prismjs/components/prism-bash.js';

import { build } from './build.js';
import { loadComponentPages } from './buildDocs/buildComponentPages.js';
import { escapeHtml } from './buildDocs/templates/html.js';
import { renderCodePanel } from './buildDocs/templates/codePanel.js';
import { renderLiveExampleInner } from './buildDocs/templates/liveExample.js';
import {
    renderNavigation,
    renderNavigationGroup,
    renderNavigationLink,
} from './buildDocs/templates/navigation.js';
import {
    renderPagination,
    renderPaginationLink,
    renderPaginationPlaceholder,
} from './buildDocs/templates/pagination.js';
import {
    renderTableOfContents,
} from './buildDocs/templates/tableOfContents.js';

const PAGES_INDEX_PATH = 'docs/_pages/pages.json';
const LAYOUT_PATH = 'docs/_layout.html';
const PAGE_FRAGMENT_PATH = (slug) => `docs/_pages/${slug}.html`;
const OUTPUT_PAGE_PATH = (slug) => `build/docs/${slug}.html`;

const OUTPUT_DIR = 'build/docs';
const NOJEKYLL_SOURCE = 'docs/.nojekyll';
const NOJEKYLL_DEST = 'build/docs/.nojekyll';

const HIGHLIGHT_ENTRYPOINT = 'docs/_scripts/highlight.js';
const HIGHLIGHT_OUTFILE = 'build/docs/assets/highlight.js';
const PRISM_LICENSE_SOURCE = 'node_modules/prismjs/LICENSE';
const PRISM_LICENSE_DEST = 'build/docs/assets/prism-LICENSE.txt';
const COMPONENT_SNAPSHOT_OUTDIR = 'build/docs/assets/components';

const HEADING_PATTERN = /<h([23])\s+id="([^"]+)">([^<]+)<\/h[23]>/g;
const CODE_BLOCK_PATTERN =
    /<pre>\s*<code class="language-([a-z]+)">([\s\S]*?)<\/code>\s*<\/pre>/g;
const LIVE_EXAMPLE_OPEN_TAG_PATTERN =
    /<div\s+class="example"\s+data-playground="([a-z-]+)"\s+id="([^"]+)"\s*>/g;
const LAYOUT_PLACEHOLDER_PATTERN = /\{\{(\w+)}}/g;

const HTML_ENTITIES = {
    lt: '<',
    gt: '>',
    amp: '&',
    quot: '"',
    apos: "'",
    '#39': "'",
};

const ENTITY_PATTERN = /&(lt|gt|amp|quot|apos|#39);/g;

const CODE_LANGUAGE_LABELS = {
    html: 'HTML',
    javascript: 'JavaScript',
    css: 'CSS',
    bash: 'Terminal',
};

const TOC_SUBSECTION_LEVEL = '3';

function decodeHtmlEntities(value) {
    return value.replace(ENTITY_PATTERN, (_, entity) => HTML_ENTITIES[entity]);
}

function getDistinctGroups(pages) {
    const groupNames = pages.map((page) => page.group);
    return [...new Set(groupNames)];
}

function extractHeadings(htmlContent) {
    const matches = [...htmlContent.matchAll(HEADING_PATTERN)];
    return matches.map(([, level, id, title]) => ({
        id,
        title,
        isSubsection: level === TOC_SUBSECTION_LEVEL,
    }));
}

function buildTableOfContents(htmlContent) {
    const headings = extractHeadings(htmlContent);
    return renderTableOfContents(headings);
}

function highlightOneCodeBlock(language, escapedCode) {
    const prismLanguage = Prism.languages[language];
    if (!prismLanguage)
        throw new Error(`Unknown code language: ${language}`);

    const rawCode = decodeHtmlEntities(escapedCode);
    const highlightedCode = Prism.highlight(rawCode, prismLanguage, language);
    const label = CODE_LANGUAGE_LABELS[language];

    return renderCodePanel({ language, label, highlightedCode });
}

function highlightCodeBlocks(htmlContent) {
    return htmlContent.replace(
        CODE_BLOCK_PATTERN,
        (_, language, escapedCode) => highlightOneCodeBlock(language, escapedCode),
    );
}

function enhanceLiveExamples(htmlContent) {
    return htmlContent.replace(
        LIVE_EXAMPLE_OPEN_TAG_PATTERN,
        (openingTag, component, exampleId) => {
            const innerHtml = renderLiveExampleInner({ component, exampleId });
            return `${openingTag}${innerHtml}`;
        },
    );
}

function buildNavigation(pages, currentSlug) {
    const groups = getDistinctGroups(pages);

    const groupsHtml = groups.map((groupName) => {
        const pagesInGroup = pages.filter((page) => page.group === groupName);
        const linksHtml = pagesInGroup
            .map((page) => renderNavigationLink({
                slug: page.slug,
                title: escapeHtml(page.title),
                tag: page.tag ?? '',
                isCurrentPage: page.slug === currentSlug,
            }))
            .join('\n');

        return renderNavigationGroup({
            groupName: escapeHtml(groupName),
            linksHtml,
        });
    });

    return renderNavigation(groupsHtml);
}

function buildPagination(pages, currentIndex) {
    const previousPage = pages[currentIndex - 1];
    const nextPage = pages[currentIndex + 1];

    const previousHtml = previousPage
        ? renderPaginationLink({
            slug: previousPage.slug,
            title: escapeHtml(previousPage.title),
            direction: 'previous',
        })
        : renderPaginationPlaceholder();

    const nextHtml = nextPage
        ? renderPaginationLink({
            slug: nextPage.slug,
            title: escapeHtml(nextPage.title),
            direction: 'next',
        })
        : renderPaginationPlaceholder();

    return renderPagination([previousHtml, nextHtml]);
}

function renderLayout(layoutHtml, values) {
    return layoutHtml.replace(LAYOUT_PLACEHOLDER_PATTERN, (_, key) => {
        if (!(key in values))
            throw new Error(`Unknown layout placeholder: ${key}`);
        return values[key];
    });
}

async function buildPage(page, pageIndex, allPages, layoutHtml) {
    const rawContent = page.content ??
        await readFile(PAGE_FRAGMENT_PATH(page.slug), 'utf8');

    const tableOfContents = buildTableOfContents(rawContent);
    const withHighlightedCode = highlightCodeBlocks(rawContent);
    const withLiveExamples = enhanceLiveExamples(withHighlightedCode);
    const navigation = buildNavigation(allPages, page.slug);
    const pagination = buildPagination(allPages, pageIndex);

    const layoutValues = {
        title: escapeHtml(page.title),
        description: escapeHtml(page.description),
        navigation,
        content: withLiveExamples,
        toc: tableOfContents,
        pagination,
    };

    const finalHtml = renderLayout(layoutHtml, layoutValues);

    await writeFile(OUTPUT_PAGE_PATH(page.slug), finalHtml);
}

async function buildAllPages() {
    await mkdir(OUTPUT_DIR, { recursive: true });
    const staticPages = JSON.parse(await readFile(PAGES_INDEX_PATH, 'utf8'));
    const componentPages = await loadComponentPages();
    const pages = [...staticPages, ...componentPages];
    const layoutHtml = await readFile(LAYOUT_PATH, 'utf8');
    for (const [pageIndex, page] of pages.entries())
        await buildPage(page, pageIndex, pages, layoutHtml);

    return pages.length;
}

async function bundleHighlightScript() {
    await esbuild.build({
        entryPoints: [HIGHLIGHT_ENTRYPOINT],
        outfile: HIGHLIGHT_OUTFILE,
        bundle: true,
        format: 'iife',
        minify: true,
        target: ['es2020'],
    });
}

async function copyPrismLicense() {
    await copyFile(PRISM_LICENSE_SOURCE, PRISM_LICENSE_DEST);
}

async function copyNoJekyll() {
    await copyFile(NOJEKYLL_SOURCE, NOJEKYLL_DEST);
}

async function snapshotComponentsForPages() {
    await build({ outdir: COMPONENT_SNAPSHOT_OUTDIR });
}

const pageCount = await buildAllPages();

await bundleHighlightScript();
await copyPrismLicense();
await copyNoJekyll();
await snapshotComponentsForPages();

console.log(`[docs] generated ${pageCount} pages and local syntax highlighting`);
