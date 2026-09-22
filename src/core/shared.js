export function buildState(instance, root, initial) {
    const state = { built: false, disabledReasons: new Set() };
    for (const mixin of instance.constructor.mixins) {
        if (typeof mixin.init === 'function')
            Object.assign(state, mixin.init.call(instance, root) || {});
    }
    return Object.assign(state, initial);
}

export function applyProperty(owner, mixin, key) {
    if (owner.has(key)) {
        throw new Error(
            `Lattice: "${key}" from ${mixin.id ?? '(unknown)'} ` +
            `overwrites the same key from ${owner.get(key)}`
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

export function createFacade(
    { accessors = [], getters = [], methods = [], custom = {} } = {}
) {
    const facade = { ...custom };
    for (const name of accessors) facade[name] = accessorDescriptor(name);
    for (const name of getters) facade[name] = getterDescriptor(name);
    for (const name of methods) facade[name] = methodDescriptor(name);
    return facade;
}

export function Lattice(Presenter, root, options) {
    root.presenter = new Presenter(root);
    for (const name of Presenter.properties) {
        if (!Object.hasOwn(options, name)) continue;
        root.presenter[name] = options[name];
    }
    root.presenter.build();
    return root;
}
