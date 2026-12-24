import { identity } from '../../core/propertyValues.js';

export default function StateProperty(key, values = identity) {
    const mixin = {
        id: `StateProperty:${key}`,
        props: [key],
    };

    Object.defineProperty(mixin, key, {
        get() {
            return values.read(this.state.properties?.[key] ?? null);
        },

        set(value) {
            const next = values.write(value);
            this.state.properties ??= {};
            if (next === this.state.properties[key]) return;
            this.state.properties[key] = next;
            this.changed(key);
        },
    });

    return mixin;
}
