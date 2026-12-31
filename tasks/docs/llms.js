import { readFile, writeFile } from 'node:fs/promises';
import { renderComponentMarkdown } from './templates/componentMarkdown.js';

const PACKAGE_JSON_PATH = 'package.json';
const DEFAULT_BASE_URL = 'https://matortheeternal.github.io/lattice';
const TRAILING_SLASH_PATTERN = /\/+$/;
const OPTIONAL_GROUPS = new Set(['Performance']);

const CONVENTIONS = [
    'Package: `@lattice-elements/lattice` (only runtime dependency: `@floating-ui/dom`).',
    '',
    'Key conventions:',
    '- Importing components has no side effects; call `register(LatticeButton, ...)` '
        + '(which registers dependencies automatically) or import '
        + '`@lattice-elements/lattice/all`.',
    '- Import `@lattice-elements/lattice/theme/lattice-dark.css` (or '
        + '`lattice-light.css`) and add class `ltc-theme-dark` (or `ltc-theme-light`) '
        + 'to `<html>`.',
    '- Components render in light DOM. Use `data-slot="..."` (not `slot="..."`) '
        + 'for named slots, and style internal native elements directly.',
    '- Component styles live in `@layer lattice.components, lattice.states;`. '
        + 'Place app styles in an earlier `@layer` so unlayered rules do not '
        + 'override component states.',
    '- Register icon libraries (`registerIconLibrary(\'default\', '
        + 'new UrlIconLibrary(...))`) before calling `register(...)`.',
    '- After a component builds, update labels via `.text` and dynamic lists via '
        + '`.provision(...)` rather than overwriting `.textContent` or `.innerHTML`.',
];

async function readDocsBaseUrl() {
    const pkg = JSON.parse(await readFile(PACKAGE_JSON_PATH, 'utf8'));
    const homepage = pkg.homepage ?? DEFAULT_BASE_URL;
    return homepage.replace(TRAILING_SLASH_PATTERN, '');
}

function renderLinkList(entries) {
    return entries.map(({ label, url, description }) => {
        return `- [${label}](${url}): ${description}`;
    }).join('\n');
}

function toStaticLink(page, baseUrl) {
    const suffix = page.slug === 'index' ? '/' : `/${page.slug}`;
    return {
        label: page.title,
        url: `${baseUrl}${suffix}`,
        description: page.description,
    };
}

function toComponentLink(page, baseUrl) {
    return {
        label: `${page.title} (\`${page.tag}\`)`,
        url: `${baseUrl}/${page.slug}.md`,
        description: page.description,
    };
}

function renderStaticGroupSections(staticPages, baseUrl) {
    const primaryPages = staticPages.filter((page) => !OPTIONAL_GROUPS.has(page.group));
    const groupNames = [...new Set(primaryPages.map((page) => page.group))];
    const sections = [];

    for (const groupName of groupNames) {
        const links = primaryPages
            .filter((page) => page.group === groupName)
            .map((page) => toStaticLink(page, baseUrl));
        sections.push(`## ${groupName}`, '', renderLinkList(links), '');
    }

    return sections;
}

function renderLlmsIndex({ staticPages, componentPages, baseUrl }) {
    const staticSections = renderStaticGroupSections(staticPages, baseUrl);
    const optionalLinks = [
        ...staticPages
            .filter((page) => OPTIONAL_GROUPS.has(page.group))
            .map((page) => toStaticLink(page, baseUrl)),
        {
            label: 'Full component reference (llms-full.txt)',
            url: `${baseUrl}/llms-full.txt`,
            description: 'Combined Markdown reference for all Lattice components.',
        },
    ];
    const componentLinks = componentPages
        .map((page) => toComponentLink(page, baseUrl));

    const summary = `> A fast, light-DOM web component library of `
        + `${componentPages.length} browser-native custom elements with a `
        + 'Shoelace-compatible API.';

    return [
        '# Lattice',
        '',
        summary,
        '',
        ...CONVENTIONS,
        '',
        ...staticSections,
        '## Components',
        '',
        renderLinkList(componentLinks),
        '',
        '## Optional',
        '',
        renderLinkList(optionalLinks),
        '',
    ].join('\n');
}

function renderLlmsFull(componentDocs, componentCount) {
    const summary = `> A fast, light-DOM web component library of `
        + `${componentCount} browser-native custom elements with a `
        + 'Shoelace-compatible API.';

    const header = ['# Lattice', '', summary, '', ...CONVENTIONS].join('\n');
    const body = componentDocs
        .map((entry) => entry.markdown.trimEnd())
        .join('\n\n---\n\n');
    return `${header}\n\n---\n\n${body}\n`;
}

export async function buildLlmsDocs({ outputDir, staticPages, componentPages }) {
    const baseUrl = await readDocsBaseUrl();
    const renderedComponents = componentPages.map((page) => ({
        slug: page.slug,
        markdown: renderComponentMarkdown({
            ...page.doc,
            examples: page.examples,
        }),
    }));

    await Promise.all([
        writeFile(
            `${outputDir}/llms.txt`,
            renderLlmsIndex({ staticPages, componentPages, baseUrl }),
        ),
        writeFile(
            `${outputDir}/llms-full.txt`,
            renderLlmsFull(renderedComponents, componentPages.length),
        ),
        ...renderedComponents.map(({ slug, markdown }) => {
            return writeFile(`${outputDir}/${slug}.md`, markdown);
        }),
    ]);

    return renderedComponents.length;
}
