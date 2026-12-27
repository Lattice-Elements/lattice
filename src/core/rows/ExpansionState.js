export default class ExpansionState {
    #states = new Map();
    #visited = null;
    #initial = null;

    has(key) {
        return this.#states.get(key) === true;
    }

    set(key, expanded) {
        if (this.has(key) === expanded) return false;
        this.#states.set(key, expanded);
        return true;
    }

    isOpen(entry) {
        const expanded = this.#states.has(entry.key)
            ? this.#states.get(entry.key)
            : Boolean(this.#initial?.(entry.item));
        this.#states.set(entry.key, expanded);
        this.#visited?.set(entry.key, expanded);
        return expanded;
    }

    beginProvision(initial) {
        this.#initial = initial;
        this.#visited = new Map();
    }

    endProvision() {
        this.#states = this.#visited;
        this.#visited = null;
    }

    expandAll(rows) {
        const expanded = [];
        for (const entry of rows.branches())
            if (this.set(entry.key, true)) expanded.push(entry.item);
        return expanded;
    }

    collapseAll(rows) {
        const collapsed = [];
        for (const [key, expanded] of this.#states) {
            const entry = rows.entryOf(key);
            if (!expanded || !entry) continue;
            this.#states.set(key, false);
            collapsed.push(entry.item);
        }
        return collapsed;
    }
}
