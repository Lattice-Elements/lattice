let nextGeneratedId = 0;

export function uniqueId(document, preferred) {
    let candidate = preferred;
    while (document.getElementById(candidate))
        candidate = `${preferred}-${++nextGeneratedId}`;
    return candidate;
}

export function writeAttribute(element, name, value) {
    if (value == null) return removeAttribute(element, name);
    const text = String(value);
    if (text === element.getAttribute(name)) return false;
    element.setAttribute(name, text);
    return true;
}

export function addAttributeToken(element, name, token) {
    const tokens = (element.getAttribute(name) ?? '').split(' ').filter(Boolean);
    if (tokens.includes(token)) return;
    element.setAttribute(name, [...tokens, token].join(' '));
}

function removeAttribute(element, name) {
    if (!element.hasAttribute(name)) return false;
    element.removeAttribute(name);
    return true;
}

export function buildState(instance, host, initial) {
    const state = { built: false };
    const mixins = instance.constructor.mixins || [];
    for (const mixin of mixins) {
        if (typeof mixin.init === 'function')
            Object.assign(state, mixin.init.call(instance, host) || {});
    }
    return Object.assign(state, initial);
}

export function applyProperty(owner, mixin, key) {
    if (owner.has(key)) {
        throw new Error(
            `Lattice: "${key}" from ${mixin.id ?? '(unknown)'} `
            + `overwrites the same key from ${owner.get(key)}`
        );
    }
    owner.set(key, mixin.id ?? '(unknown)');
}

export function accessorDescriptor(name) {
    return {
        configurable: true,
        enumerable: true,
        get() { return this.presenter[name]; },
        set(value) { this.presenter[name] = value; }
    };
}

export function getterDescriptor(name) {
    return {
        configurable: true,
        enumerable: true,
        get() { return this.presenter[name]; }
    };
}

export function methodDescriptor(name) {
    return {
        configurable: true,
        writable: true,
        value(...args) { return this.presenter[name](...args); }
    };
}

export function createFacade(Presenter, custom = {}) {
    const facade = { ...custom };
    for (const name of Presenter.properties || [])
        facade[name] = accessorDescriptor(name);
    for (const name of Presenter.getters || [])
        facade[name] = getterDescriptor(name);
    for (const name of Presenter.methods || [])
        facade[name] = methodDescriptor(name);
    return facade;
}
