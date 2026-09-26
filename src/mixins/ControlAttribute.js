const ControlAttribute = (key, options = {}) => {
    const {
        attribute = key,
        defaultValue,
    } = options;

    const mixin = {
        id: `ControlAttribute:${key}`,
        props: [key],

        init() {
            if (defaultValue === undefined) return {};
            return { [key]: defaultValue };
        },

        sync() {
            if (!this.control) return;
            const value = this.state[key];

            if (value == null)
                this.control.removeAttribute(attribute);
            else
                this.control.setAttribute(attribute, value);
        },
    };

    Object.defineProperty(mixin, key, {
        get() {
            return this.state[key];
        },

        set(value) {
            if (value === this.state[key]) return;
            this.state[key] = value;
            this.changed(key);
            mixin.sync.call(this);
        },
    });

    return mixin;
};

export default ControlAttribute;
