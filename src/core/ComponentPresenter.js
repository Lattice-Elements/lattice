import { applyProperty, buildState, childNodesOf } from './shared.js';

const UPPERCASE_LETTER = /[A-Z]/g;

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

const EMPTY_NODES = [];

function addMixinProperties(map, mixin) {
    for (const prop of mixin.props || [])
        if (!map.has(prop)) map.set(prop, mixin);
}

function indexMixinsByProperty(mixins) {
    const map = new Map();
    for (const mixin of mixins) addMixinProperties(map, mixin);
    return map;
}

function appendNodes(target, nodes) {
    for (const node of nodes) target.appendChild(node);
}

export default class ComponentPresenter {
    static mixins = [];
    static properties = [];
    static getters = [];
    static methods = [];
    static attributeProperties = new Map();
    static reflectedProperties = [];
    static initMixins = [];
    static afterBuildMixins = [];
    static mixinsByProperty = new Map();
    static parts = {};
    static controlSelector = '';
    static controlHoldsContent = false;

    static with(...mixins) {
        const allMixins = [...(this.mixins || []), ...mixins];
        const properties = allMixins.flatMap(mixin => mixin.props || []);
        const attributeProperties = new Map(allMixins.flatMap(attributeEntries));
        const reflectedProperties = allMixins.flatMap(
            mixin => mixin.reflectedProps || []
        );
        const initMixins = allMixins.filter(
            mixin => typeof mixin.init === 'function'
        );
        const afterBuildMixins = allMixins.filter(
            mixin => typeof mixin.afterBuild === 'function'
        );
        const mixinsByProperty = indexMixinsByProperty(allMixins);
        const parts = Object.assign({}, this.parts, ...mixins.map(mixin => mixin.parts));

        const ownGetters = mixins.flatMap(mixin => mixin.getters || []);
        const ownMethods = mixins.flatMap(mixin => mixin.methods || []);
        const getters = ownGetters.length
            ? [...(this.getters || []), ...ownGetters]
            : this.getters;
        const methods = ownMethods.length
            ? [...(this.methods || []), ...ownMethods]
            : this.methods;

        class Mixed extends this {
            static mixins = allMixins;
            static properties = properties;
            static getters = getters;
            static methods = methods;
            static attributeProperties = attributeProperties;
            static reflectedProperties = reflectedProperties;
            static initMixins = initMixins;
            static afterBuildMixins = afterBuildMixins;
            static mixinsByProperty = mixinsByProperty;
            static parts = parts;
        }

        const owner = new Map();

        for (const mixin of mixins) {
            const descriptors = Object.getOwnPropertyDescriptors(mixin);
            delete descriptors.id;
            delete descriptors.props;
            delete descriptors.getters;
            delete descriptors.methods;
            delete descriptors.attributes;
            delete descriptors.reflectedProps;
            delete descriptors.parts;
            delete descriptors.attributeChanged;
            delete descriptors.init;
            delete descriptors.afterBuild;
            for (const key in descriptors)
                applyProperty(owner, mixin, key);
            Object.defineProperties(Mixed.prototype, descriptors);
        }

        return Mixed;
    }

    static proxy(...methods) {
        class Proxied extends this {
            static get methods() {
                return [...(super.methods || []), ...methods];
            }
        }

        for (const method of methods) {
            Object.defineProperty(Proxied.prototype, method, {
                writable: true,
                configurable: true,
                value() {
                    return this.control[method](...arguments);
                }
            });
        }

        return Proxied;
    }

    #watchers = {};

    constructor(host, initial) {
        this.host = host;
        this.state = buildState(this, host, initial);
    }

    get built() {
        return Boolean(this.state.built);
    }

    brand(key) {
        this.host[key] = true;
        return this;
    }

    watch(keyOrKeys, callback) {
        const keys = keyOrKeys.constructor === String
            ? [keyOrKeys]
            : keyOrKeys;
        for (const key of keys) {
            this.#watchers[key] ||= [];
            this.#watchers[key].push(callback);
        }
    }

    changed(key) {
        const watchers = this.#watchers[key] || [];
        for (const watcher of watchers) watcher();
    }

    attributeChanged(prop, value) {
        const mixin = this.constructor.mixinsByProperty.get(prop);
        if (mixin?.attributeChanged)
            return mixin.attributeChanged.call(this, value);
        this[prop] = value;
    }

    replay(propertyKeys) {
        for (const prop of propertyKeys) {
            if (!Object.hasOwn(this.host, prop)) continue;
            const value = this.host[prop];
            delete this.host[prop];
            this.host[prop] = value;
        }
        return this;
    }

    emit(type, detail = null, { cancelable = false } = {}) {
        const event = new CustomEvent(type, {
            bubbles: true,
            cancelable,
            composed: true,
            detail
        });
        this.host.dispatchEvent(event);
        return event;
    }

    get slots() {
        return {};
    }

    getSlotKey(node, slots = this.slots) {
        if (node.nodeType !== Node.ELEMENT_NODE) return 'body';
        const slot = node.getAttribute('data-slot');
        return slot !== null && Object.hasOwn(slots, slot) ? slot : 'body';
    }

    appendToHost(...nodes) {
        Element.prototype.append.call(this.host, ...nodes);
    }

    attach(key, ...nodes) {
        if (!nodes.length) return;
        this.appendToHost(...nodes);
    }

    createBodySlot(tagName = 'div') {
        this.body ||= this.host.ownerDocument.createElement(tagName);
        this.body.setAttribute('data-slot', 'body');
        return this.body;
    }

    createSlot(key, create, nodes) {
        if (!create) return this.attach(key, ...nodes);
        const groupNode = create.call(this);
        appendNodes(groupNode, nodes);
        this.attach(key, groupNode);
    }

    groupChildNodes(nodes, slots = this.slots) {
        return Map.groupBy(nodes, node => this.getSlotKey(node, slots));
    }

    get managedChildNodes() {
        return this.body ? [this.body] : EMPTY_NODES;
    }

    get slotChildNodes() {
        const managed = this.managedChildNodes;
        const isManaged = managed.length > 0
            ? node => managed.includes(node)
            : () => false;
        const children = [];
        for (const node of this.state.authoredNodes ?? EMPTY_NODES)
            if (!isManaged(node)) children.push(node);
        for (let node = this.host.firstChild; node; node = node.nextSibling) {
            if (node === this.control || isManaged(node)) continue;
            children.push(node);
        }
        return children;
    }

    buildSlots() {
        const slots = this.slots;
        const slotKeys = Object.keys(slots);
        if (!slotKeys.length) return;
        const groupedChildNodes = this.groupChildNodes(this.slotChildNodes, slots);

        for (const key of slotKeys) {
            const nodes = groupedChildNodes.get(key) || EMPTY_NODES;
            this.createSlot(key, slots[key], nodes);
        }
    }

    shouldAdopt() {
        return this.host.hasAttribute('data-ssr');
    }

    findAuthoredControl() {
        const { controlSelector } = this.constructor;
        if (!controlSelector) return null;
        let child = this.host.firstElementChild;
        for (; child; child = child.nextElementSibling)
            if (child.matches(controlSelector)) return child;
        return null;
    }

    adoptAuthoredControl() {
        if (this.state.built) return;
        const control = this.findAuthoredControl();
        if (!this.adoptControl(control)) return;
        if (this.constructor.controlHoldsContent)
            this.state.authoredNodes = childNodesOf(control);
    }

    adoptControl(existing) {
        const detached = this.control;
        if (!existing || existing === detached) return false;
        const { attributes } = detached;
        for (let index = 0; index < attributes.length; index++) {
            const { name, value } = attributes[index];
            if (!existing.hasAttribute(name)) existing.setAttribute(name, value);
        }
        if (!this.shouldAdopt()) this.transferControl(detached, existing);
        this.control = existing;
        return true;
    }

    transferControl() {}

    adoptSlot(key, container = this.host) {
        return container.querySelector(`:scope > [data-slot="${key}"]`);
    }

    adoptBodySlot(container = this.host) {
        const body = this.adoptSlot('body', container);
        if (body) this.body = body;
        return body;
    }

    adopt() {
        return Boolean(this.adoptBodySlot());
    }

    part(key) {
        return this.constructor.parts[key].resolve(this);
    }

    placePart(key) {
        this.constructor.parts[key].place(this);
    }

    removePart(key) {
        this.constructor.parts[key].remove(this);
    }

    togglePart(key, present) {
        if (!this.state.built) return;
        if (present) return this.placePart(key);
        this.removePart(key);
    }

    adoptParts() {
        for (const Part of Object.values(this.constructor.parts)) Part.adopt(this);
    }

    adoptRendered() {
        const adopted = this.adopt();
        this.adoptParts();
        return adopted;
    }

    afterBuild() {
        for (const mixin of this.constructor.afterBuildMixins)
            mixin.afterBuild.call(this);
    }

    build() {
        if (this.state.built) return;
        this.state.built = true;
        if (this.shouldAdopt() && this.adoptRendered()) return this.afterBuild();
        this.buildSlots();
        this.afterBuild();
    }
}
