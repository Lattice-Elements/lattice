import { identity } from '../../core/propertyValues.js';
import { writeAttribute } from '../../core/shared.js';

export default function ControlAttribute(key, values = identity, attribute = key) {
    const mixin = {
        id: `ControlAttribute:${key}`,
        props: [key],
        attributes: [attribute],
    };

    Object.defineProperty(mixin, key, {
        get() {
            return values.read(this.control.getAttribute(attribute));
        },

        set(value) {
            if (!writeAttribute(this.control, attribute, values.write(value))) return;
            this.changed(key);
        },
    });

    return mixin;
}
