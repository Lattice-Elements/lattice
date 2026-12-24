/**
 * Derives component documentation pages from source.
 *
 * This module traverses the named re-exports in src/components.js and
 * builds one docs page per exported component. Pages are purely derived: the component's
 * name, tag, description, slots, properties, and methods all come from
 * the JSDoc block on the component class.
 *
 * Supported JSDoc tags:
 *   @name, @tag, @description
 *   @slot <name> - <description>
 *   @default-slot <name> - <description>
 *   \@prop {<type>} <name> - <description>
 *   \@prop {<type>} [<name>=<default>] - <description>
 *   @values <name>: <value>, ...
 *   @method <signature> - <description>
 *   @page <slug> - document this component as a section of another
 *                  component's page; its navigation link points there
 *
 * A line that does not start with a tag continues the previous tag's text.
 *
 * A strategy handles each tag in jsDocStrategies.js.
 *
 * The module reads sources as text instead of importing it, so the
 * docs build never executes browser globals like customElements.
 */

import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { loadExamplesBySlug } from './examples.js';
import { getJsdocTagStrategy } from './jsDocStrategies.js';
import { renderComponentPage } from './templates/componentPage.js';

const COMPONENTS_INDEX_PATH = 'src/components.js';
const COMPONENTS_GROUP = 'Components';
const TAG_PREFIX_PATTERN = /^ltc-/;

const COMMENT_PREFIX_PATTERN = /^\s*\*\s?/;
const EXPORT_PATTERN = /export\s*{\s*default\s+as\s+(\w+)\s*}\s*from\s*'([^']+)'/g;

function parseComponentIndex(source) {
    const exports = [...source.matchAll(EXPORT_PATTERN)];
    if (!exports.length) {
        throw new Error(
            `Could not find the components export in ${COMPONENTS_INDEX_PATH}`
        );
    }
    const filesByClass = new Map(exports.map(
        ([, className, specifier]) => [className, specifier]
    ));
    const classNames = exports.map(([, className]) => className);

    return { filesByClass, classNames };
}

function extractCommentLines(source, className) {
    const classPattern = new RegExp(
        `(?:export\\s+default\\s+)?class\\s+${className}\\b`
    );
    const classIndex = source.search(classPattern);
    if (classIndex === -1)
        throw new Error(`Could not find class ${className} in its source file`);
    const commentStart = source.lastIndexOf('/*', classIndex);
    const commentEnd = source.indexOf('*/', commentStart);
    if (commentStart === -1 || commentEnd === -1 || commentEnd > classIndex)
        throw new Error(`Could not find the JSDoc block for ${className}`);

    const lines = source
        .slice(commentStart + 2, commentEnd)
        .split('\n')
        .map((line) => line.replace(COMMENT_PREFIX_PATTERN, '').trim())
        .filter((line) => line.length > 0);
    return foldContinuationLines(lines);
}

function foldContinuationLines(lines) {
    const folded = [];
    for (const line of lines) {
        if (line.startsWith('@') || !folded.length) {
            folded.push(line);
            continue;
        }
        folded[folded.length - 1] += ` ${line}`;
    }
    return folded;
}

function applyCommentLine(doc, context, line) {
    const strategy = getJsdocTagStrategy(line);
    if (strategy) return strategy.apply(doc, context);
    if (line.startsWith('@'))
        throw new Error(`Unknown JSDoc tag for ${context.className}: ${line}`);
}

function parseComponentDoc(source, className, fallbackTag) {
    const doc = {
        name: null,
        tag: null,
        description: null,
        slots: [],
        properties: [],
        methods: [],
        page: null,
    };
    const context = { propertiesByName: new Map(), className };

    for (const line of extractCommentLines(source, className))
        applyCommentLine(doc, context, line);

    if (!doc.name) throw new Error(`Missing @name for ${className}`);
    if (!doc.description) throw new Error(`Missing @description for ${className}`);
    doc.tag ??= fallbackTag;
    if (!doc.tag) throw new Error(`Missing @tag for ${className}`);

    return { ...doc, className };
}

function toPageEntry(doc, examplesBySlug, companions) {
    const withExamples = (entry) => ({
        ...entry,
        examples: examplesBySlug.get(slugOf(entry)) ?? [],
    });
    return {
        slug: slugOf(doc),
        title: doc.name,
        description: doc.description,
        group: COMPONENTS_GROUP,
        tag: doc.tag,
        scripts: ['capacity'],
        content: renderComponentPage({
            ...withExamples(doc),
            companions: companions.map(withExamples),
        }),
    };
}

function toNavigationEntry(doc) {
    return {
        slug: slugOf(doc),
        title: doc.name,
        group: COMPONENTS_GROUP,
        tag: doc.tag,
        href: `${doc.page}.html#${slugOf(doc)}`,
    };
}

function companionsOf(doc, docs) {
    return docs.filter((candidate) => candidate.page === slugOf(doc));
}

function toEntry(doc, docs, examplesBySlug) {
    if (doc.page) return toNavigationEntry(doc);
    return toPageEntry(doc, examplesBySlug, companionsOf(doc, docs));
}

function slugOf(doc) {
    return doc.tag.replace(TAG_PREFIX_PATTERN, '');
}

export async function loadComponentPages() {
    const indexPath = resolve(COMPONENTS_INDEX_PATH);
    const indexSource = await readFile(indexPath, 'utf8');
    const { filesByClass, classNames } = parseComponentIndex(indexSource);

    const docs = [];
    for (const className of classNames) {
        const specifier = filesByClass.get(className);
        if (!specifier)
            throw new Error(`Could not resolve the source file for ${className}`);
        const source = await readFile(resolve(dirname(indexPath), specifier), 'utf8');
        docs.push(parseComponentDoc(source, className));
    }

    const examplesBySlug = await loadExamplesBySlug(docs.map(slugOf));

    return docs.map((doc) => toEntry(doc, docs, examplesBySlug));
}
