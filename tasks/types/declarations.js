import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { discoverFiles } from '../discover.js';
import { loadComponentDocs } from '../docs/components.js';
import { renderComponentDeclaration } from './componentDeclaration.js';
import { assertDeclaredEvents } from './events.js';
import { loadLattice, publicMembers, publicStaticMethods } from './publicMembers.js';

const SOURCE = 'src/';
const SHARED_TYPES_PATH = 'src/types.d.ts';
const EXPORTED_TYPE_PATTERN = /^export (?:interface|type) (\w+)/gm;
const PRESENTER_EXPORT_PATTERN = /default\s+as\s+(\w+)\s*}\s*from\s*'\.\/([^']+)\.js'/g;
const PRESENTER_IMPORT
    = 'import ComponentPresenter from \'../../core/ComponentPresenter.js\';';
const JAVASCRIPT_PATTERN = /\.js$/;

function declarationPath(specifier) {
    return specifier.replace('./', '').replace(JAVASCRIPT_PATTERN, '.d.ts');
}

async function handwrittenDeclarations() {
    const declarations = new Map();
    for (const path of await discoverFiles('src', '.d.ts'))
        declarations.set(path.slice(SOURCE.length), await readFile(path, 'utf8'));
    return declarations;
}

function typeImports(docs, sharedTypes) {
    const imports = new Map();
    for (const [, name] of sharedTypes.matchAll(EXPORTED_TYPE_PATTERN))
        imports.set(name, `import type { ${name} } from '../../types.js';`);
    for (const { className, specifier } of docs) {
        const path = specifier.replace('./components/', '../');
        imports.set(className, `import type ${className} from '${path}';`);
    }
    return imports;
}

function renderPresenter(name) {
    return [
        PRESENTER_IMPORT,
        '',
        `export default class ${name} extends ComponentPresenter {}`,
        '',
    ].join('\n');
}

async function addPresenters(declarations) {
    const source = await readFile('src/presenters.js', 'utf8');
    declarations.set('presenters.d.ts', source);
    for (const [, name, path] of source.matchAll(PRESENTER_EXPORT_PATTERN))
        declarations.set(`${path}.d.ts`, renderPresenter(name));
}

function renderJsxIndex(docs) {
    const imports = docs.map(({ className, specifier }) => (
        `import type { ${className}Attributes } from '${specifier}';`
    ));
    const entries = docs.map(({ className, tag }) => (
        `    '${tag}': ${className}Attributes;`
    ));
    return [
        ...imports,
        '',
        'export interface LatticeIntrinsicElements {',
        ...entries,
        '}',
        '',
    ].join('\n');
}

async function addComponents(declarations) {
    const docs = await loadComponentDocs();
    const lattice = await loadLattice();
    const imports = typeImports(docs, await readFile(SHARED_TYPES_PATH, 'utf8'));
    declarations.set('components.d.ts', await readFile('src/components.js', 'utf8'));
    declarations.set('jsx.d.ts', renderJsxIndex(docs));
    for (const doc of docs) {
        const Component = lattice[doc.className];
        const members = publicMembers(Component);
        declarations.set(
            declarationPath(doc.specifier),
            renderComponentDeclaration(
                doc,
                members,
                imports,
                Component.observedAttributes,
                publicStaticMethods(Component)
            )
        );
    }
}

export async function createDeclarations() {
    await assertDeclaredEvents(SHARED_TYPES_PATH);
    const declarations = await handwrittenDeclarations();
    await addComponents(declarations);
    await addPresenters(declarations);
    return declarations;
}

export async function writeDeclarations(outdir) {
    for (const [path, source] of await createDeclarations()) {
        const target = join(outdir, path);
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, source);
    }
}
