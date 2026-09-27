import { identity } from '../../core/propertyValues.js';

export default function Attribute(key, values = identity, attribute = key) {
    const mixin = {
        id: `Attribute:${key}`,
        props: [key],
        reflectedProps: [key],
    };

    Object.defineProperty(mixin, key, {
        get() {
            return values.read(this.root.getAttribute(attribute));
        },

        set(value) {
            value = values.write(value);
            if (value == null) {
                if (!this.root.hasAttribute(attribute)) return;
                this.root.removeAttribute(attribute);
            } else {
                value = String(value);
                if (value === this.root.getAttribute(attribute)) return;
                this.root.setAttribute(attribute, value);
            }

            // Component hosts notify through attributeChangedCallback.
            if (this.root.presenter !== this) this.changed(key);
        },
    });

    return mixin;
}
