import { identity } from '../../core/propertyValues.js';

export default function ControlAttribute(key, values = identity) {
    const mixin = {
        id: `ControlAttribute:${key}`,
        props: [key],
    };

    Object.defineProperty(mixin, key, {
        get() {
            return values.read(this.control.getAttribute(key));
        },

        set(value) {
            value = values.write(value);
            if (value == null) {
                if (!this.control.hasAttribute(key)) return;
                this.control.removeAttribute(key);
            } else {
                value = String(value);
                if (value === this.control.getAttribute(key)) return;
                this.control.setAttribute(key, value);
            }
            this.changed(key);
        },
    });

    return mixin;
}
