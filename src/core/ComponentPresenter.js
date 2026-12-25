import { applyProperty, buildState } from './shared.js';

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

export default class ComponentPresenter {
    static with(...mixins) {
        const allMixins = [...(this.mixins || []), ...mixins];

        class Mixed extends this {
            static get mixins() {
                return allMixins;
            }
        }

        const owner = new Map();

        for (const mixin of mixins) {
            const descriptors = Object.getOwnPropertyDescriptors(mixin);
            delete descriptors.id;
            delete descriptors.props;
            delete descriptors.attributes;
            delete descriptors.reflectedProps;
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
                return methods;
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

    static get properties() {
        const mixins = this.mixins || [];
        return mixins.flatMap(mixin => mixin.props || []);
    }

    static get attributeProperties() {
        const mixins = this.mixins || [];
        return new Map(mixins.flatMap(attributeEntries));
    }

    static get reflectedProperties() {
        const mixins = this.mixins || [];
        return mixins.flatMap(mixin => mixin.reflectedProps || []);
    }

    #watchers = {};

    constructor(host, initial = {}) {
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
        const mixin = (this.constructor.mixins || []).find(candidate =>
            candidate.props?.includes(prop)
        );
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

    getSlotKey(node) {
        if (node.nodeType !== Node.ELEMENT_NODE) return 'body';
        const slot = node.dataset?.slot;
        return Object.hasOwn(this.slots, slot) ? slot : 'body';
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
        groupNode.append(...nodes);
        this.attach(key, groupNode);
    }

    groupChildNodes(nodes) {
        return Map.groupBy(nodes, node => this.getSlotKey(node));
    }

    get managedChildNodes() {
        return this.body ? [this.body] : [];
    }

    buildSlots() {
        const slotKeys = Object.keys(this.slots);
        if (!slotKeys.length) return;
        const groupedChildNodes = this.groupChildNodes(
            [...this.host.childNodes].filter(node => {
                return !this.managedChildNodes.includes(node);
            })
        );

        for (const [key, create] of Object.entries(this.slots)) {
            const nodes = groupedChildNodes.get(key) || [];
            this.createSlot(key, create, nodes);
        }
    }

    build() {
        if (this.state.built) return;
        this.state.built = true;
        this.buildSlots();
        for (const mixin of this.constructor.mixins || [])
            mixin.afterBuild?.call(this);
    }
}
