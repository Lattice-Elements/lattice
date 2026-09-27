import { identity } from '../../core/propertyValues.js';

export default function ControlProperty(key, values = identity) {
    const mixin = {
        id: `ControlProperty:${key}`,
        props: [key],
    };

    Object.defineProperty(mixin, key, {
        get() {
            return values.read(this.control[key]);
        },

        set(value) {
            const oldValue = values.read(this.control[key]);
            value = values.write(value);
            if (oldValue === values.read(value)) return;
            this.control[key] = value;
            if (oldValue === values.read(this.control[key])) return;
            this.changed(key);
        },
    });

    return mixin;
}
