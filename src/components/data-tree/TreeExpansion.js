export default class TreeExpansion {
    keys = new Set();

    has(key) {
        return this.keys.has(key);
    }

    set(key, expanded) {
        if (this.keys.has(key) === expanded) return false;
        if (expanded) this.keys.add(key);
        if (!expanded) this.keys.delete(key);
        return true;
    }

    adopt(rows, previous, initiallyExpanded) {
        const keys = new Set();
        for (const entry of rows.order) {
            if (!entry.isBranch) continue;
            if (this.#keeps(entry, previous, initiallyExpanded)) keys.add(entry.key);
        }
        this.keys = keys;
    }

    expandAll(rows) {
        const expanded = [];
        for (const entry of rows.order) {
            if (!entry.isBranch || this.keys.has(entry.key)) continue;
            this.keys.add(entry.key);
            expanded.push(entry.item);
        }
        return expanded;
    }

    collapseAll(rows) {
        const collapsed = [];
        for (const key of this.keys) collapsed.push(rows.entryOf(key).item);
        this.keys = new Set();
        return collapsed;
    }

    #keeps(entry, previous, initiallyExpanded) {
        if (previous?.has(entry.key)) return this.keys.has(entry.key);
        return Boolean(initiallyExpanded?.(entry.item));
    }
}
