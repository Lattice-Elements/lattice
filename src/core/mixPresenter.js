import { applyProperty } from './shared.js';

const UPPERCASE_LETTER = /[A-Z]/g;

const MIXIN_CONFIG_KEYS = [
    'id', 'props', 'getters', 'methods', 'attributes', 'reflectedProps', 'parts',
    'attributeChanged', 'init', 'afterBuild',
];

function hyphenate(prop) {
    return prop.replace(UPPERCASE_LETTER, letter => `-${letter.toLowerCase()}`);
}

function attributeEntries(mixin) {
    const props = mixin.props || [];
    return props.map((prop, index) => {
        const attribute = mixin.attributes?.[index] ?? hyphenate(prop);
        return [attribute, prop];
    });
}

function addMixinProperties(map, mixin) {
    for (const prop of mixin.props || [])
        if (!map.has(prop)) map.set(prop, mixin);
}

function indexMixinsByProperty(mixins) {
    const map = new Map();
    for (const mixin of mixins) addMixinProperties(map, mixin);
    return map;
}

function reflectedProps(mixin) {
    return mixin.reflectedProps || [];
}

function withHook(mixins, hook) {
    return mixins.filter(mixin => typeof mixin[hook] === 'function');
}

function extendList(inherited, mixins, key) {
    const own = mixins.flatMap(mixin => mixin[key] || []);
    return own.length ? [...(inherited || []), ...own] : inherited;
}

function memberDescriptors(mixin) {
    const descriptors = Object.getOwnPropertyDescriptors(mixin);
    for (const key of MIXIN_CONFIG_KEYS) delete descriptors[key];
    return descriptors;
}

function defineMembers(prototype, mixins) {
    const owner = new Map();
    for (const mixin of mixins) {
        const descriptors = memberDescriptors(mixin);
        for (const key in descriptors) applyProperty(owner, mixin, key);
        Object.defineProperties(prototype, descriptors);
    }
}

export default function mixPresenter(Base, mixins) {
    const allMixins = [...(Base.mixins || []), ...mixins];

    class Mixed extends Base {
        static mixins = allMixins;
        static properties = allMixins.flatMap(mixin => mixin.props || []);
        static getters = extendList(Base.getters, mixins, 'getters');
        static methods = extendList(Base.methods, mixins, 'methods');
        static attributeProperties = new Map(allMixins.flatMap(attributeEntries));
        static reflectedProperties = allMixins.flatMap(reflectedProps);
        static initMixins = withHook(allMixins, 'init');
        static afterBuildMixins = withHook(allMixins, 'afterBuild');
        static mixinsByProperty = indexMixinsByProperty(allMixins);
        static parts = Object.assign({}, Base.parts, ...mixins.map(mixin => mixin.parts));
    }

    defineMembers(Mixed.prototype, mixins);
    return Mixed;
}
