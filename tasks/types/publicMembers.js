import esbuild from 'esbuild';
import { flatCssPlugin, textAssetLoaders } from '../esbuild.js';

const LIFECYCLE_CALLBACK_PATTERN = /Callback$/;
const INTERNAL_MEMBERS = new Set(['constructor', 'presenter', 'on', 'build']);

class HTMLElement {}

export async function loadLattice() {
    const bundle = await esbuild.build({
        entryPoints: ['src/index.js'],
        bundle: true,
        write: false,
        format: 'esm',
        target: 'es2022',
        loader: textAssetLoaders,
        plugins: [flatCssPlugin],
    });
    const source = Buffer.from(bundle.outputFiles[0].contents).toString('base64');
    globalThis.HTMLElement ??= HTMLElement;
    return import(`data:text/javascript;base64,${source}`);
}

function isPublic(name) {
    return !INTERNAL_MEMBERS.has(name) && !LIFECYCLE_CALLBACK_PATTERN.test(name);
}

function prototypesOf(Component) {
    const prototypes = [];
    let prototype = Component.prototype;
    while (prototype !== globalThis.HTMLElement.prototype) {
        prototypes.unshift(prototype);
        prototype = Object.getPrototypeOf(prototype);
    }
    return prototypes;
}

export function publicStaticMethods(Component) {
    const descriptors = Object.entries(Object.getOwnPropertyDescriptors(Component));
    return new Set(descriptors
        .filter(([, descriptor]) => typeof descriptor.value === 'function')
        .map(([name]) => name));
}

export function publicMembers(Component) {
    const descriptors = prototypesOf(Component).flatMap(
        prototype => Object.entries(Object.getOwnPropertyDescriptors(prototype))
    );
    const members = new Map();
    for (const [name, descriptor] of descriptors) {
        if (!isPublic(name)) continue;
        members.set(name, {
            isMethod: typeof descriptor.value === 'function',
            isReadonly: Boolean(descriptor.get) && !descriptor.set,
        });
    }
    return members;
}
