import ColumnValues from '../../core/rows/ColumnValues.js';
import { sortedOrder } from '../../core/rows/sortedOrder.js';

const SORT_SIGNS = {
    ascending: 1,
    descending: -1,
};

function withSourcePrefix(specs) {
    const last = specs.findLastIndex(spec => spec.column.sortedBySource);
    return specs.filter((spec, index) => index >= last || spec.column.sortedBySource);
}

export function sortSpecs(sort, columns) {
    const byId = new Map(columns.map(column => [column.id, column]));
    const specs = [];
    for (const entry of sort) {
        const column = byId.get(entry.column);
        const sign = SORT_SIGNS[entry.direction];
        if (!column || !sign) continue;
        specs.push({ column, sign, entry });
    }
    return withSourcePrefix(specs);
}

export default class TableRows {
    #values = new ColumnValues();

    constructor(items, key) {
        this.items = items;
        this.keys = items.map(item => key(item));
        this.order = [];
        this.positions = new Map();
    }

    get count() {
        return this.items.length;
    }

    has(key) {
        return this.positions.has(key);
    }

    positionOf(key) {
        return this.positions.get(key) ?? -1;
    }

    itemAt(position) {
        return this.items[this.order[position]];
    }

    keyAt(position) {
        return this.keys[this.order[position]];
    }

    get displayKeys() {
        return this.order.map(index => this.keys[index]);
    }

    get displayItems() {
        return this.order.map(index => this.items[index]);
    }

    valueAt(column, position) {
        return this.#valueOf(column, this.order[position]);
    }

    forgetValues() {
        this.#values = new ColumnValues();
    }

    sort(specs) {
        const valueOf = (column, index) => this.#valueOf(column, index);
        const order = sortedOrder(this.items, specs, valueOf);
        this.order = order;
        const entries = order.map((index, position) => [this.keys[index], position]);
        this.positions = new Map(entries);
    }

    #valueOf(column, index) {
        return this.#values.valueOf(column, index, this.items[index]);
    }
}
