/**
 * Loads per-component examples from YAML files.
 *
 * Each component owns a directory, `docs/_examples/<slug>/`, holding
 * one YAML file per example:
 *
 *   name: Basic
 *   description: A button with a text label.
 *   source: |-
 *     <ltc-button>Save changes</ltc-button>
 *
 * The example id is derived from the slug and filename, so
 * `button/basic.yaml` becomes the `button-basic` playground. Files
 * are sorted by filename, so numeric prefixes (`01-`, `02-`, ...)
 * control the display order.
 *
 * A file that cannot be parsed, is missing a field, or collides with
 * an existing example id is reported on stderr and skipped; the build
 * continues with the remaining examples.
 */

import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { load as loadYaml } from 'js-yaml';

const EXAMPLES_DIR = 'docs/_examples';
const YAML_PATTERN = /\.ya?ml$/;

const REQUIRED_FIELDS = ['name', 'description', 'source'];

function findValidationProblem(data) {
    if (typeof data !== 'object' || data === null || Array.isArray(data))
        return 'expected a mapping with name, description, and source';
    for (const field of REQUIRED_FIELDS) {
        if (typeof data[field] !== 'string' || data[field].trim() === '')
            return `missing or empty "${field}"`;
    }
    return null;
}

async function loadExampleFile(slug, file, seenIds, skip) {
    const label = `${slug}/${file}`;
    const id = `${slug}-${file.replace(YAML_PATTERN, '')}`;

    let data;
    try {
        data = loadYaml(await readFile(resolve(EXAMPLES_DIR, slug, file), 'utf8'));
    } catch (error) {
        skip(label, error.message);
        return null;
    }

    const problem = findValidationProblem(data);
    if (problem) {
        skip(label, problem);
        return null;
    }

    if (seenIds.has(id)) {
        skip(label, `duplicate example id "${id}"`);
        return null;
    }
    seenIds.add(id);

    return {
        id,
        component: slug,
        name: data.name,
        description: data.description,
        source: data.source,
    };
}

async function readExampleDirectories() {
    try {
        return await readdir(EXAMPLES_DIR, { withFileTypes: true });
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error;
    }
}

async function loadComponentExamples(slug, seenIds, skip) {
    const files = (await readdir(resolve(EXAMPLES_DIR, slug)))
        .filter((file) => YAML_PATTERN.test(file))
        .sort();
    const examples = [];
    for (const file of files) {
        const example = await loadExampleFile(slug, file, seenIds, skip);
        if (example) examples.push(example);
    }
    return examples;
}

export async function loadExamplesBySlug(validSlugs) {
    const examplesBySlug = new Map();
    const seenIds = new Set();
    const slugs = new Set(validSlugs);
    let skipped = 0;
    const skip = (label, reason) => {
        skipped += 1;
        console.error(`[docs] Skipping example ${label}: ${reason}`);
    };

    for (const entry of await readExampleDirectories()) {
        if (!entry.isDirectory()) continue;
        if (!slugs.has(entry.name)) {
            skip(entry.name, 'no matching component page');
            continue;
        }
        const examples = await loadComponentExamples(entry.name, seenIds, skip);
        examplesBySlug.set(entry.name, examples);
    }

    if (skipped > 0)
        console.error(`[docs] Skipped ${skipped} example(s)`);

    return examplesBySlug;
}
