import mixPresenter from './mixPresenter.js';
import { buildState, childNodesOf } from './shared.js';

const EMPTY_NODES = [];

function watchesKey(keyOrKeys, key) {
    return keyOrKeys.constructor === String ? keyOrKeys === key : keyOrKeys.includes(key);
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
        return mixPresenter(this, mixins);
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

    #watchers = [];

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
        this.#watchers.push({ keys: keyOrKeys, callback });
    }

    changed(key) {
        for (const { keys, callback } of this.#watchers)
            if (watchesKey(keys, key)) callback();
    }

    attributeChanged(prop, value) {
        const mixin = this.constructor.mixinsByProperty.get(prop);
        if (mixin?.attributeChanged)
            return mixin.attributeChanged.call(this, value);
        this[prop] = value;
    }

    replay(propertyOrder) {
        const assigned = Object.keys(this.host).filter(prop => propertyOrder.has(prop));
        assigned.sort((a, b) => propertyOrder.get(a) - propertyOrder.get(b));
        for (const prop of assigned) {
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
