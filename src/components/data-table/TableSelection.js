export const NONE = Symbol('none');

function sameKeys(a, b) {
    if (a.size !== b.size) return false;
    for (const key of a) if (!b.has(key)) return false;
    return true;
}

export default class TableSelection {
    keys = new Set();
    active = NONE;
    anchor = NONE;

    clone() {
        const copy = new TableSelection();
        copy.keys = new Set(this.keys);
        copy.active = this.active;
        copy.anchor = this.anchor;
        return copy;
    }

    equals(other) {
        return this.active === other.active && sameKeys(this.keys, other.keys);
    }

    has(key) {
        return this.keys.has(key);
    }

    replace(keys, active) {
        this.keys = new Set(keys);
        this.active = active;
        this.anchor = active;
    }

    toggle(key) {
        if (!this.keys.delete(key)) this.keys.add(key);
        this.active = key;
        this.anchor = key;
    }

    extend(keys, active, additive) {
        const base = additive ? this.keys : [];
        this.keys = new Set([...base, ...keys]);
        this.active = active;
    }

    focus(key) {
        this.active = key;
    }

    retain(isPresent) {
        for (const key of this.keys) if (!isPresent(key)) this.keys.delete(key);
        if (this.anchor !== NONE && !isPresent(this.anchor)) this.anchor = this.active;
    }

    clear() {
        this.replace([], NONE);
    }
}
