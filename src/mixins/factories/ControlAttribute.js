import { identity } from '../../core/propertyValues.js';
import { writeAttribute } from '../../core/shared.js';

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
            if (!writeAttribute(this.control, key, values.write(value))) return;
            this.changed(key);
        },
    });

    return mixin;
}
