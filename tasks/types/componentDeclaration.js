const KEBAB_LETTER_PATTERN = /-(\w)/g;
const HYPHEN_PATTERN = /-/g;
const STRING_TYPE_PATTERN = /\bstring\b(?!\[)/;
const VALUE_SEPARATOR_PATTERN = /\s*,\s*/;
const METHOD_NAME_PATTERN = /^\w+/;
const BASE_IMPORT
    = 'import LatticeComponent from \'../../core/LatticeComponent.js\';';
const TYPE_NAME_PATTERN = /\b[A-Z]\w+/g;

const ATTRIBUTE_ONLY = new Set(['publish', 'subscribe']);

const HTML_ELEMENT_TYPES = { autocapitalize: 'string', autocorrect: 'any' };

const WRITE_TYPES = { form: 'string | null' };

export function normalizeAttributeName(name) {
    return name.replace(HYPHEN_PATTERN, '').toLowerCase();
}

export function observedAttributeMap(observedAttributes = []) {
    return new Map(
        observedAttributes.map(attr => [normalizeAttributeName(attr), attr])
    );
}

export function propertyNameOf(property) {
    return property.name.replace(
        KEBAB_LETTER_PATTERN,
        (match, letter) => letter.toUpperCase()
    );
}

export function propertyTypeOf(property) {
    const inherited = HTML_ELEMENT_TYPES[property.name];
    if (inherited) return inherited;
    if (!property.values) return property.type;
    const values = property.values.split(VALUE_SEPARATOR_PATTERN)
        .map(value => `'${value}'`);
    return property.type.replace(STRING_TYPE_PATTERN, values.join(' | '));
}

export function attributeTypeOf(property) {
    return WRITE_TYPES[propertyNameOf(property)] ?? propertyTypeOf(property);
}

function accessorDeclaration(name, type) {
    const writeType = WRITE_TYPES[name];
    if (!writeType) return null;
    return `get ${name}(): ${type};\n    set ${name}(value: ${writeType});`;
}

function describe(description) {
    return `    /** ${description} */\n`;
}

function documentedMembers(doc) {
    const members = new Map();
    for (const property of doc.properties) {
        const name = propertyNameOf(property);
        if (ATTRIBUTE_ONLY.has(name)) continue;
        const type = propertyTypeOf(property);
        members.set(name, {
            isMethod: false,
            description: property.description,
            declaration: `${name}: ${type};`,
            accessors: accessorDeclaration(name, type),
        });
    }
    for (const { signature, description, isStatic } of doc.methods) {
        if (isStatic) continue;
        const [name] = signature.match(METHOD_NAME_PATTERN);
        members.set(name, { isMethod: true, description, declaration: `${signature};` });
    }
    return members;
}

function documentedStaticMethods(doc) {
    const methods = new Map();
    for (const { signature, description, isStatic } of doc.methods) {
        if (!isStatic) continue;
        const [name] = signature.match(METHOD_NAME_PATTERN);
        methods.set(name, { description, declaration: `static ${signature};` });
    }
    return methods;
}

function staticMethodProblems(documented, actualStatics) {
    const undocumented = [...actualStatics]
        .filter(name => !documented.has(name))
        .map(name => `${name} needs a @method static tag`);
    const missing = [...documented.keys()]
        .filter(name => !actualStatics.has(name))
        .map(name => `static ${name} is documented but does not exist`);
    return [...undocumented, ...missing];
}

function undocumentedMembers(documented, actual) {
    return [...actual]
        .filter(([name, { isMethod }]) => documented.get(name)?.isMethod !== isMethod)
        .map(([name, { isMethod }]) => (
            `${name} needs a ${isMethod ? '@method' : '@prop'} tag`
        ));
}

function missingMembers(documented, actual) {
    return [...documented.keys()]
        .filter(name => !actual.has(name))
        .map(name => `${name} is documented but does not exist`);
}

function assertSameMembers(className, documented, actual, staticProblems) {
    const problems = [
        ...undocumentedMembers(documented, actual),
        ...missingMembers(documented, actual),
        ...staticProblems,
    ];
    if (!problems.length) return;
    throw new Error(
        `The doc block of ${className} does not match its members: ${problems.join('; ')}`
    );
}

function renderMember({ description, declaration, accessors }, { isReadonly }) {
    if (isReadonly) return `${describe(description)}    readonly ${declaration}`;
    return `${describe(description)}    ${accessors ?? declaration}`;
}

function referencedImports(body, className, importsByType) {
    const names = new Set(body.match(TYPE_NAME_PATTERN));
    names.delete(className);
    return [...names]
        .filter(name => importsByType.has(name))
        .sort()
        .map(name => importsByType.get(name));
}

function formatKey(name) {
    return name.includes('-') ? `'${name}'` : name;
}

function renderJsxMember(name, type, description) {
    return `${describe(description)}    ${formatKey(name)}?: ${type};`;
}

function jsxPropertyLines(doc, actual, attrMap) {
    const lines = [];
    for (const property of doc.properties) {
        const name = propertyNameOf(property);
        if (actual.get(name)?.isReadonly) continue;
        const type = attributeTypeOf(property);
        if (ATTRIBUTE_ONLY.has(name)) {
            lines.push(renderJsxMember(property.name, type, property.description));
            continue;
        }
        lines.push(renderJsxMember(name, type, property.description));
        const attribute = attrMap.get(normalizeAttributeName(property.name));
        if (attribute && attribute !== name)
            lines.push(renderJsxMember(attribute, type, property.description));
    }
    return lines;
}

function jsxEventLines(doc) {
    const lines = [];
    for (const { name, description } of doc.events) {
        if (!name.startsWith('ltc-')) continue;
        const handler = `(event: LatticeEventMap['${name}']) => void`;
        lines.push(renderJsxMember(`on${name}`, handler, description));
    }
    return lines;
}

export function renderComponentDeclaration(
    doc,
    actual,
    importsByType,
    observedAttributes = [],
    actualStatics = new Set()
) {
    const { className, description, tag } = doc;
    const documented = documentedMembers(doc);
    const documentedStatics = documentedStaticMethods(doc);
    const staticProblems = staticMethodProblems(documentedStatics, actualStatics);
    assertSameMembers(className, documented, actual, staticProblems);

    const members = [
        ...[...documentedStatics.values()]
            .map(member => renderMember(member, { isReadonly: false })),
        ...[...documented]
            .map(([name, member]) => renderMember(member, actual.get(name))),
    ];
    const attrMap = observedAttributeMap(observedAttributes);
    const jsxMembers = [
        ...jsxPropertyLines(doc, actual, attrMap),
        ...jsxEventLines(doc),
    ];
    const signatures = [
        ...[...documentedStatics.values()].map(member => member.declaration),
        ...[...documented.values()].map(member => member.declaration),
        ...jsxMembers,
        'LatticeJSXAttributes',
    ];
    const imports = referencedImports(signatures.join('\n'), className, importsByType);

    return [
        BASE_IMPORT,
        ...imports,
        '',
        `/** ${description} */`,
        `export default class ${className} extends LatticeComponent {`,
        ...members,
        '}',
        '',
        `export interface ${className}Attributes `
            + `extends LatticeJSXAttributes<${className}> {`,
        ...jsxMembers,
        '}',
        '',
        'declare global {',
        '    interface HTMLElementTagNameMap {',
        `        '${tag}': ${className};`,
        '    }',
        '    namespace JSX {',
        '        interface IntrinsicElements {',
        `            '${tag}': ${className}Attributes;`,
        '        }',
        '    }',
        '}',
        '',
    ].join('\n');
}
