import { applyProperty, buildState } from './shared.js';

export default class ComponentPresenter {
    static with(...mixins) {
        class Mixed extends this {
            static get mixins() {
                return mixins;
            }

            constructor(...args) {
                super(...args);
            }
        }

        const owner = new Map();

        for (const mixin of mixins) {
            const descriptors = Object.getOwnPropertyDescriptors(mixin);
            delete descriptors.id;
            delete descriptors.props;
            delete descriptors.init;
            delete descriptors.sync;
            for (const key in descriptors)
                applyProperty(owner, mixin, key);
            Object.defineProperties(Mixed.prototype, descriptors);
        }

        return Mixed;
    }

    static get properties() {
        const mixins = this.mixins || [];
        return mixins.flatMap(mixin => mixin.props || []);
    }

    #watchers = {};

    constructor(root, initial = {}) {
        this.root = root;
        this.state = buildState(this, root, initial);
    }

    get built() {
        return Boolean(this.state.built);
    }

    brand(key) {
        this.root[key] = true;
        return this;
    }

    watch(keyOrKeys, callback) {
        const keys = keyOrKeys.constructor === String
            ? [keyOrKeys]
            : keyOrKeys;
        for (const key of keys) {
            this.#watchers[key] ||= []
            this.#watchers[key].push(callback);
        }
    }

    changed(key) {
        const watchers = this.#watchers[key] || [];
        for (const watcher of watchers) watcher();
    }

    replay(propertyKeys) {
        for (const prop of propertyKeys) {
            if (!Object.hasOwn(this.root, prop)) continue;
            const value = this.root[prop];
            delete this.root[prop];
            this.root[prop] = value;
        }
        return this;
    }

    emit(type, detail = null) {
        const event = new CustomEvent(type, {
            bubbles: true,
            composed: true,
            detail
        });
        this.root.dispatchEvent(event);
    }

    syncAttributeState(key) {
        if (!this.state.built) return;
        const stateValue = this.state[key];
        const attrValue = this.root.getAttribute(key);
        if (attrValue !== stateValue)
            this.root.setAttribute(key, stateValue);
    }

    sync(mixinId) {
        const mixins = this.constructor.mixins || [];
        const targetMixin = mixins.find(mixin => mixin.id === mixinId);
        if (targetMixin) targetMixin.sync.call(this);
    }

    get slots() {
        return [];
    }

    getSlotKey(node) {
        if (node.nodeType !== Node.ELEMENT_NODE) return 'body';
        for (const key of this.slots) {
            if (node.hasAttribute(`data-ltc-${key}`))
                return key;
        }
        return 'body';
    }

    attach(...nodes) {
        this.root.append(...nodes);
    }

    buildSlots() {
        if (!this.slots.length) return;
        this.body ||= this.root.ownerDocument.createElement('span');
        this.body.setAttribute('data-ltc-body', '');
        const groupedChildNodes = Map.groupBy(
            [...this.root.childNodes].filter(node => node !== this.body),
            node => this.getSlotKey(node)
        );
        for (const key of this.slots) {
            const nodes = groupedChildNodes.get(key) || [];
            if (key === 'body') {
                this.body.append(...nodes);
                this.attach(this.body);
            } else {
                this.attach(...nodes);
            }
        }
    }

    build() {
        if (this.state.built) return;
        this.state.built = true;
        this.buildSlots();
        for (const mixin of this.constructor.mixins || [])
            mixin.sync?.call(this);
    }
}
