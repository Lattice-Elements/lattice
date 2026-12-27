const UNSET = Symbol('unset');

const SORT_SIGNS = {
    ascending: 1,
    descending: -1,
};

function compareOrder(specs, records, a, b) {
    for (let index = 0; index < specs.length; index++) {
        const diff = specs[index].column.compare(records[index][a], records[index][b]);
        if (diff) return diff * specs[index].sign;
    }
    return 0;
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
    return specs;
}

export default class TableRows {
    #values = new WeakMap();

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

    valueAt(column, index) {
        const values = this.#columnValues(column);
        if (values[index] === UNSET) values[index] = column.dataOf(this.items[index]);
        return values[index];
    }

    sort(specs) {
        const order = this.items.map((item, index) => index);
        if (specs.length) order.sort(this.#comparator(specs));
        this.order = order;
        const entries = order.map((index, position) => [this.keys[index], position]);
        this.positions = new Map(entries);
    }

    #comparator(specs) {
        const records = specs.map(({ column }) => this.#records(column));
        return (a, b) => compareOrder(specs, records, a, b);
    }

    #records(column) {
        return this.items.map((item, index) => ({
            item,
            value: this.valueAt(column, index),
        }));
    }

    #columnValues(column) {
        let values = this.#values.get(column);
        if (values) return values;
        values = new Array(this.count).fill(UNSET);
        this.#values.set(column, values);
        return values;
    }
}
