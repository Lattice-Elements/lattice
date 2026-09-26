/**
 * Derives component documentation pages from source.
 *
 * This module traverses the `components` export of src/index.js (the
 * array re-exported from src/components.js) and builds one docs page
 * per exported component. Pages are purely derived: the component's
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

const IMPORT_PATTERN = /^import\s+(\w+)\s+from\s+'([^']+)'/gm;
const DEFINE_PATTERN = /customElements\.define\('([^']+)',\s*(\w+)\)/g;
const EXPORT_ORDER_PATTERN = /export default \[([\s\S]*?)]/;

function parseComponentIndex(source) {
    const filesByClass = new Map(
        [...source.matchAll(IMPORT_PATTERN)].map(
            ([, className, specifier]) => [className, specifier]
        ),
    );
    const tagsByClass = new Map(
        [...source.matchAll(DEFINE_PATTERN)].map(
            ([, tag, className]) => [className, tag]
        ),
    );
    const orderMatch = source.match(EXPORT_ORDER_PATTERN);
    if (!orderMatch)
        throw new Error(`Could not find the components export in ${COMPONENTS_INDEX_PATH}`);
    const classNames = orderMatch[1].split(',').map(
        (entry) => entry.trim()
    ).filter(Boolean);

    return { filesByClass, tagsByClass, classNames };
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

    return source
        .slice(commentStart + 2, commentEnd)
        .split('\n')
        .map((line) => line.replace(/^\s*\*\s?/, '').trim())
        .filter((line) => line.length > 0);
}

function parseComponentDoc(source, className, fallbackTag) {
    const doc = {
        name: null,
        tag: null,
        description: null,
        slots: [],
        properties: [],
        methods: []
    };
    const context = { propertiesByName: new Map(), className };

    for (const line of extractCommentLines(source, className)) {
        const strategy = getJsdocTagStrategy(line);
        if (!strategy) {
            if (line.startsWith('@'))
                throw new Error(`Unknown JSDoc tag for ${className}: ${line}`);
            continue;
        }
        strategy.apply(doc, context);
    }

    if (!doc.name) throw new Error(`Missing @name for ${className}`);
    if (!doc.description) throw new Error(`Missing @description for ${className}`);
    doc.tag ??= fallbackTag;
    if (!doc.tag) throw new Error(`Missing @tag for ${className}`);

    return { ...doc, className };
}

function toPageEntry(doc, examples) {
    return {
        slug: doc.tag.replace(TAG_PREFIX_PATTERN, ''),
        title: doc.name,
        description: doc.description,
        group: COMPONENTS_GROUP,
        tag: doc.tag,
        content: renderComponentPage({ ...doc, examples }),
    };
}

function slugOf(doc) {
    return doc.tag.replace(TAG_PREFIX_PATTERN, '');
}

export async function loadComponentPages() {
    const indexPath = resolve(COMPONENTS_INDEX_PATH);
    const indexSource = await readFile(indexPath, 'utf8');
    const { filesByClass, tagsByClass, classNames } = parseComponentIndex(indexSource);

    const docs = [];
    for (const className of classNames) {
        const specifier = filesByClass.get(className);
        if (!specifier)
            throw new Error(`Could not resolve the source file for ${className}`);
        const source = await readFile(resolve(dirname(indexPath), specifier), 'utf8');
        const tag = tagsByClass.get(className);
        docs.push(parseComponentDoc(source, className, tag));
    }

    const examplesBySlug = await loadExamplesBySlug(docs.map(slugOf));

    return docs.map((doc) => toPageEntry(doc, examplesBySlug.get(slugOf(doc)) ?? []));
}
