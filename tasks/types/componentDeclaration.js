const KEBAB_LETTER_PATTERN = /-(\w)/g;
const STRING_TYPE_PATTERN = /\bstring\b(?!\[)/;
const VALUE_SEPARATOR_PATTERN = /\s*,\s*/;
const METHOD_NAME_PATTERN = /^\w+/;
const BASE_IMPORT
    = 'import LatticeComponent from \'../../core/LatticeComponent.js\';';
const TYPE_NAME_PATTERN = /\b[A-Z]\w+/g;

const ATTRIBUTE_ONLY = new Set(['publish', 'subscribe']);

const HTML_ELEMENT_TYPES = { autocapitalize: 'string', autocorrect: 'any' };

export function propertyNameOf(property) {
    return property.name.replace(
        KEBAB_LETTER_PATTERN,
        (match, letter) => letter.toUpperCase()
    );
}

function propertyTypeOf(property) {
    const inherited = HTML_ELEMENT_TYPES[property.name];
    if (inherited) return inherited;
    if (!property.values) return property.type;
    const values = property.values.split(VALUE_SEPARATOR_PATTERN)
        .map(value => `'${value}'`);
    return property.type.replace(STRING_TYPE_PATTERN, values.join(' | '));
}

function describe(description) {
    return `    /** ${description} */\n`;
}

function documentedMembers(doc) {
    const members = new Map();
    for (const property of doc.properties) {
        const name = propertyNameOf(property);
        if (ATTRIBUTE_ONLY.has(name)) continue;
        members.set(name, {
            isMethod: false,
            description: property.description,
            declaration: `${name}: ${propertyTypeOf(property)};`,
        });
    }
    for (const { signature, description } of doc.methods) {
        const [name] = signature.match(METHOD_NAME_PATTERN);
        members.set(name, { isMethod: true, description, declaration: `${signature};` });
    }
    return members;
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

function assertSameMembers(className, documented, actual) {
    const problems = [
        ...undocumentedMembers(documented, actual),
        ...missingMembers(documented, actual),
    ];
    if (!problems.length) return;
    throw new Error(
        `The doc block of ${className} does not match its members: ${problems.join('; ')}`
    );
}

function renderMember({ description, declaration }, { isReadonly }) {
    const modifier = isReadonly ? 'readonly ' : '';
    return `${describe(description)}    ${modifier}${declaration}`;
}

function referencedImports(body, className, importsByType) {
    const names = new Set(body.match(TYPE_NAME_PATTERN));
    names.delete(className);
    return [...names]
        .filter(name => importsByType.has(name))
        .sort()
        .map(name => importsByType.get(name));
}

export function renderComponentDeclaration(doc, actual, importsByType) {
    const { className, description, tag } = doc;
    const documented = documentedMembers(doc);
    assertSameMembers(className, documented, actual);

    const members = [...documented]
        .map(([name, member]) => renderMember(member, actual.get(name)));
    const signatures = [...documented.values()].map(member => member.declaration);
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
        'declare global {',
        '    interface HTMLElementTagNameMap {',
        `        '${tag}': ${className};`,
        '    }',
        '}',
        '',
    ].join('\n');
}
