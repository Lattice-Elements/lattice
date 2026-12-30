import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadComponentDocs } from './docs/components.js';
import {
    attributeTypeOf,
    normalizeAttributeName,
    observedAttributeMap,
    propertyNameOf,
    propertyTypeOf,
} from './types/componentDeclaration.js';
import { loadLattice, publicMembers } from './types/publicMembers.js';

const PACKAGE_PATH = 'package.json';
const CEM_SCHEMA_VERSION = '1.0.0';
const WEB_TYPES_SCHEMA = 'https://json.schemastore.org/web-types';
const SUPERCLASS_MODULE = 'dist/esm/core/LatticeComponent.js';
const ATTRIBUTE_ONLY = new Set(['publish', 'subscribe']);
const TAG_PREFIX_PATTERN = /^ltc-/;
const METHOD_SIGNATURE_PATTERN = /^(\w+)(?:<[^>]+>)?\((.*)\):\s*(.+)$/;
const OPTIONAL_PARAM_PATTERN = /\?$/;
const BRACKET_DELTA = {
    '<': 1, '(': 1, '{': 1, '[': 1,
    '>': -1, ')': -1, '}': -1, ']': -1,
};

function modulePathOf(specifier) {
    return specifier.replace('./', 'dist/esm/');
}

function eventTypeOf(event) {
    if (event.detail) return `CustomEvent<${event.detail}>`;
    if (event.name.startsWith('ltc-')) return 'CustomEvent<null>';
    return 'Event';
}

function splitTopLevelParams(raw) {
    if (!raw.trim()) return [];
    const params = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < raw.length; i++) {
        depth += BRACKET_DELTA[raw[i]] ?? 0;
        if (raw[i] !== ',' || depth !== 0) continue;
        params.push(raw.slice(start, i).trim());
        start = i + 1;
    }
    params.push(raw.slice(start).trim());
    return params;
}

function parseParameter(param) {
    const colon = param.indexOf(':');
    if (colon === -1) return { name: param };
    const rawName = param.slice(0, colon).trim();
    const optional = OPTIONAL_PARAM_PATTERN.test(rawName);
    const name = rawName.replace(OPTIONAL_PARAM_PATTERN, '');
    const type = { text: param.slice(colon + 1).trim() };
    return optional ? { name, optional: true, type } : { name, type };
}

function methodEntry(name, description, isStatic) {
    return isStatic
        ? { kind: 'method', name, static: true, description }
        : { kind: 'method', name, description };
}

function renderMethod({ signature, description, isStatic }) {
    const match = signature.match(METHOD_SIGNATURE_PATTERN);
    if (!match) return methodEntry(signature, description, isStatic);
    const [, name, rawParams, returnType] = match;
    const method = methodEntry(name, description, isStatic);
    const parameters = splitTopLevelParams(rawParams).map(parseParameter);
    if (parameters.length) method.parameters = parameters;
    method.return = { type: { text: returnType.trim() } };
    return method;
}

function attributeNameOf(property, attrMap) {
    const name = propertyNameOf(property);
    if (ATTRIBUTE_ONLY.has(name)) return property.name;
    return attrMap.get(normalizeAttributeName(property.name)) ?? null;
}

function renderField(property, member, attribute) {
    const field = {
        kind: 'field',
        name: propertyNameOf(property),
        description: property.description,
        type: { text: propertyTypeOf(property) },
    };
    if (property.default !== null) field.default = property.default;
    if (attribute) {
        field.attribute = attribute;
        field.reflects = true;
    }
    if (member?.isReadonly) field.readonly = true;
    return field;
}

function renderAttribute(property, attribute) {
    const entry = {
        name: attribute,
        description: property.description,
        type: { text: attributeTypeOf(property) },
    };
    if (property.default !== null) entry.default = property.default;
    const fieldName = propertyNameOf(property);
    if (!ATTRIBUTE_ONLY.has(fieldName)) entry.fieldName = fieldName;
    return entry;
}

function collectMembersAndAttributes(doc, actual, attrMap) {
    const fields = [];
    const attributes = [];
    for (const property of doc.properties) {
        const name = propertyNameOf(property);
        const attribute = attributeNameOf(property, attrMap);
        if (attribute) attributes.push(renderAttribute(property, attribute));
        if (ATTRIBUTE_ONLY.has(name)) continue;
        fields.push(renderField(property, actual.get(name), attribute));
    }
    return {
        members: [...fields, ...doc.methods.map(renderMethod)],
        attributes,
    };
}

function renderCemModule(doc, Component) {
    const modulePath = modulePathOf(doc.specifier);
    const actual = publicMembers(Component);
    const attrMap = observedAttributeMap(Component.observedAttributes);
    const { members, attributes } = collectMembersAndAttributes(doc, actual, attrMap);
    const declaration = {
        kind: 'class',
        description: doc.description,
        name: doc.className,
        tagName: doc.tag,
        customElement: true,
        superclass: { name: 'LatticeComponent', module: SUPERCLASS_MODULE },
        slots: doc.slots.map(slot => ({
            name: slot.isDefault ? '' : slot.name,
            description: slot.description,
        })),
        members,
        attributes,
        events: doc.events.map(event => ({
            name: event.name,
            description: event.description,
            type: { text: eventTypeOf(event) },
        })),
    };
    return {
        kind: 'javascript-module',
        path: modulePath,
        declarations: [declaration],
        exports: [
            {
                kind: 'js',
                name: 'default',
                declaration: { name: doc.className, module: modulePath },
            },
            {
                kind: 'custom-element-definition',
                name: doc.tag,
                declaration: { name: doc.className, module: modulePath },
            },
        ],
    };
}

function renderWebTypeAttribute(property, attribute) {
    const value = { type: attributeTypeOf(property) };
    if (property.default !== null) value.default = property.default;
    return { name: attribute, description: property.description, value };
}

function renderWebTypeProperty(property, member) {
    const entry = {
        name: propertyNameOf(property),
        description: property.description,
        type: propertyTypeOf(property),
    };
    if (member?.isReadonly) entry['read-only'] = true;
    return entry;
}

function renderWebTypeElement(doc, Component, homepage) {
    const actual = publicMembers(Component);
    const attrMap = observedAttributeMap(Component.observedAttributes);
    const attributes = [];
    const properties = [];
    for (const property of doc.properties) {
        const name = propertyNameOf(property);
        const attribute = attributeNameOf(property, attrMap);
        if (attribute) attributes.push(renderWebTypeAttribute(property, attribute));
        if (ATTRIBUTE_ONLY.has(name)) continue;
        properties.push(renderWebTypeProperty(property, actual.get(name)));
    }
    const slug = doc.tag.replace(TAG_PREFIX_PATTERN, '');
    return {
        name: doc.tag,
        description: doc.description,
        'doc-url': `${homepage}/${slug}.html`,
        attributes,
        slots: doc.slots.map(slot => ({
            name: slot.isDefault ? 'default' : slot.name,
            description: slot.description,
        })),
        js: {
            properties,
            events: doc.events.map(({ name, description }) => ({ name, description })),
        },
    };
}

export async function createManifests() {
    const pkg = JSON.parse(await readFile(PACKAGE_PATH, 'utf8'));
    const docs = await loadComponentDocs();
    const lattice = await loadLattice();
    const cem = {
        schemaVersion: CEM_SCHEMA_VERSION,
        readme: '',
        package: {
            name: pkg.name,
            description: pkg.description,
            version: pkg.version,
            author: pkg.author,
            homepage: pkg.homepage,
            license: pkg.license,
        },
        modules: docs.map(doc => renderCemModule(doc, lattice[doc.className])),
    };
    const webTypes = {
        $schema: WEB_TYPES_SCHEMA,
        name: pkg.name,
        version: pkg.version,
        'js-types-syntax': 'typescript',
        'description-markup': 'markdown',
        contributions: {
            html: {
                elements: docs.map(doc => (
                    renderWebTypeElement(doc, lattice[doc.className], pkg.homepage)
                )),
            },
        },
    };
    return new Map([
        ['custom-elements.json', `${JSON.stringify(cem, null, 2)}\n`],
        ['web-types.json', `${JSON.stringify(webTypes, null, 2)}\n`],
    ]);
}

export async function writeManifests(outdir) {
    await mkdir(outdir, { recursive: true });
    for (const [filename, content] of await createManifests())
        await writeFile(join(outdir, filename), content);
}
