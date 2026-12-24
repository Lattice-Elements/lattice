import { identity } from '../../core/propertyValues.js';
import { writeAttribute } from '../../core/shared.js';

export default function Attribute(key, values = identity, attribute = key) {
    const mixin = {
        id: `Attribute:${key}`,
        props: [key],
        attributes: [attribute],
        reflectedProps: [key],
    };

    Object.defineProperty(mixin, key, {
        get() {
            return values.read(this.host.getAttribute(attribute));
        },

        set(value) {
            const written = writeAttribute(
                this.host,
                attribute,
                values.write(value)
            );
            if (!written) return;

            // Component hosts notify through attributeChangedCallback.
            if (this.host.presenter !== this) this.changed(key);
        },
    });

    return mixin;
}
