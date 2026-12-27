function itemsOf(children) {
    return children ? [...children] : [];
}

export default class TreeRows {
    entries = new Map();
    order = [];
    keys = [];
    rows = [];
    positions = new Map();

    constructor(roots, { key, children }) {
        this.keyOf = key;
        this.childrenOf = children;
        this.roots = this.#index(roots, null, 1);
    }

    get count() {
        return this.rows.length;
    }

    get displayKeys() {
        return this.keys;
    }

    get visibleKeys() {
        return this.rows.map(entry => entry.key);
    }

    get displayItems() {
        return this.order.map(entry => entry.item);
    }

    has(key) {
        return this.entries.has(key);
    }

    entryOf(key) {
        return this.entries.get(key) ?? null;
    }

    positionOf(key) {
        return this.positions.get(key) ?? -1;
    }

    entryAt(position) {
        return this.rows[position] ?? null;
    }

    itemAt(position) {
        return this.rows[position].item;
    }

    keyAt(position) {
        return this.rows[position].key;
    }

    flatten(isExpanded) {
        const rows = [];
        this.#appendVisible(rows, this.roots, isExpanded);
        this.rows = rows;
        this.positions = new Map(rows.map((entry, position) => [entry.key, position]));
    }

    visibleAncestorOf(key) {
        let entry = this.entryOf(key);
        while (entry && !this.positions.has(entry.key)) entry = entry.parent;
        return entry;
    }

    #appendVisible(rows, entries, isExpanded) {
        for (const entry of entries) {
            rows.push(entry);
            if (entry.isBranch && isExpanded(entry.key))
                this.#appendVisible(rows, entry.children, isExpanded);
        }
    }

    #index(items, parent, level) {
        const siblings = itemsOf(items);
        const place = { parent, level, setSize: siblings.length };
        const entries = [];
        for (let index = 0; index < siblings.length; index++)
            entries.push(this.#entry(siblings[index], place, index));
        return entries;
    }

    #entry(item, { parent, level, setSize }, index) {
        const key = this.keyOf(item);
        const entry = {
            item, key, parent, level, posInSet: index + 1, setSize,
            children: null, isBranch: false,
        };
        this.entries.set(key, entry);
        this.order.push(entry);
        this.keys.push(key);
        entry.children = this.#index(this.childrenOf(item), entry, level + 1);
        entry.isBranch = entry.children.length > 0;
        return entry;
    }
}
