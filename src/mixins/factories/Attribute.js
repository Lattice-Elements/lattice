import { identity } from '../../core/propertyValues.js';

export default function Attribute(key, values = identity) {
    const mixin = {
        id: `Attribute:${key}`,
        props: [key],
        reflectedProps: [key],
    };

    Object.defineProperty(mixin, key, {
        get() {
            return values.read(this.root.getAttribute(key));
        },

        set(value) {
            value = values.write(value);
            if (value == null) {
                if (!this.root.hasAttribute(key)) return;
                this.root.removeAttribute(key);
            } else {
                value = String(value);
                if (value === this.root.getAttribute(key)) return;
                this.root.setAttribute(key, value);
            }

            // Component hosts notify through attributeChangedCallback.
            if (this.root.presenter !== this) this.changed(key);
        },
    });

    return mixin;
}
