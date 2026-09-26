const ControlBooleanAttribute = (key, options = {}) => {
    const { attribute = key, defaultValue = false } = options;

    const mixin = {
        id: `ControlBooleanAttribute:${key}`,
        props: [key],

        init() {
            return { [key]: defaultValue };
        },

        sync() {
            if (!this.control) return;
            this.control.toggleAttribute(attribute, this.state[key]);
        },
    };

    Object.defineProperty(mixin, key, {
        get() {
            return this.state[key];
        },

        set(value) {
            value = Boolean(value) || value === '';
            if (value === this.state[key]) return;
            this.state[key] = value;
            this.changed(key);
            mixin.sync.call(this);
        },
    });

    return mixin;
};

export default ControlBooleanAttribute;
