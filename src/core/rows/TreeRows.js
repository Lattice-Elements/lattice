import ColumnValues from './ColumnValues.js';
import { sortedOrder } from './sortedOrder.js';

function itemsOf(children) {
    return children ? [...children] : [];
}

export default class TreeRows {
    entries = new Map();
    rows = [];
    positions = new Map();
    values = new ColumnValues();
    #nextIndex = 0;

    constructor(roots, { key, children, hasChildren, specs = [] }) {
        this.keyOf = key;
        this.childItemsOf = children;
        this.hasChildren = hasChildren;
        this.specs = specs;
        this.roots = this.#createEntries(itemsOf(roots), null, 1);
    }

    get count() {
        return this.rows.length;
    }

    get visibleKeys() {
        return this.rows.map(entry => entry.key);
    }

    get keys() {
        return this.visibleKeys;
    }

    get displayKeys() {
        return this.visibleKeys;
    }

    get displayItems() {
        return this.rows.map(entry => entry.item);
    }

    has(key) {
        return this.entries.has(key);
    }

    entryOf(key) {
        return this.entries.get(key) ?? null;
    }

    locate(key) {
        if (!this.entries.has(key)) this.#search(key, this.roots);
        return this.entryOf(key);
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

    valueAt(column, position) {
        return this.valueOf(column, this.rows[position]);
    }

    valueOf(column, entry) {
        return this.values.valueOf(column, entry.index, entry.item);
    }

    childrenOf(entry) {
        if (!entry.children) this.#loadChildren(entry);
        return entry.children;
    }

    flatten(isOpen) {
        const rows = [];
        this.#appendVisible(rows, this.roots, isOpen);
        this.rows = rows;
        this.positions = new Map(rows.map((entry, position) => [entry.key, position]));
    }

    sort(specs) {
        this.specs = specs;
        this.roots = this.#sorted(this.roots);
        for (const entry of this.entries.values())
            if (entry.children) entry.children = this.#sorted(entry.children);
    }

    *branches(entries = this.roots) {
        for (const entry of entries) {
            const children = entry.isBranch ? this.childrenOf(entry) : [];
            if (!entry.isBranch) continue;
            yield entry;
            yield* this.branches(children);
        }
    }

    visibleAncestorOf(key) {
        let entry = this.entryOf(key);
        while (entry && !this.positions.has(entry.key)) entry = entry.parent;
        return entry;
    }

    #search(key, entries) {
        for (const entry of entries) {
            if (!entry.isBranch) continue;
            const children = this.childrenOf(entry);
            if (this.entries.has(key) || this.#search(key, children)) return true;
        }
        return false;
    }

    #appendVisible(rows, entries, isOpen) {
        for (const entry of entries) {
            rows.push(entry);
            if (entry.isBranch && isOpen(entry))
                this.#appendVisible(rows, this.childrenOf(entry), isOpen);
        }
    }

    #loadChildren(entry) {
        const items = this.#childItems(entry);
        entry.children = this.#createEntries(items, entry, entry.level + 1);
        entry.isBranch = entry.children.length > 0;
    }

    #childItems(entry) {
        entry.childItems ??= itemsOf(this.childItemsOf(entry.item));
        return entry.childItems;
    }

    #isBranch(entry) {
        if (this.hasChildren) return Boolean(this.hasChildren(entry.item));
        return this.#childItems(entry).length > 0;
    }

    #createEntries(items, parent, level) {
        return this.#sorted(items.map(item => this.#entry(item, parent, level)));
    }

    #entry(item, parent, level) {
        const key = this.keyOf(item);
        const entry = {
            item, key, parent, level, index: this.#nextIndex++, posInSet: 0, setSize: 0,
            childItems: null, children: null, isBranch: false,
        };
        this.entries.set(key, entry);
        entry.isBranch = this.#isBranch(entry);
        return entry;
    }

    #sorted(entries) {
        const sorted = this.specs.length ? this.#ordered(entries) : entries;
        for (let index = 0; index < sorted.length; index++) {
            sorted[index].posInSet = index + 1;
            sorted[index].setSize = sorted.length;
        }
        return sorted;
    }

    #ordered(entries) {
        const items = entries.map(entry => entry.item);
        const valueOf = (column, index) => this.valueOf(column, entries[index]);
        return sortedOrder(items, this.specs, valueOf).map(index => entries[index]);
    }
}
