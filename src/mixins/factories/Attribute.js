import { identity } from '../../core/propertyValues.js';

export default function Attribute(key, values = identity, attribute = key) {
    const mixin = {
        id: `Attribute:${key}`,
        props: [key],
        reflectedProps: [key],
    };

    Object.defineProperty(mixin, key, {
        get() {
            return values.read(this.host.getAttribute(attribute));
        },

        set(value) {
            value = values.write(value);
            if (value == null) {
                if (!this.host.hasAttribute(attribute)) return;
                this.host.removeAttribute(attribute);
            } else {
                value = String(value);
                if (value === this.host.getAttribute(attribute)) return;
                this.host.setAttribute(attribute, value);
            }

            // Component hosts notify through attributeChangedCallback.
            if (this.host.presenter !== this) this.changed(key);
        },
    });

    return mixin;
}
