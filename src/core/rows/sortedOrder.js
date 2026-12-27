function compareOrder(specs, records, a, b) {
    for (let index = 0; index < specs.length; index++) {
        const diff = specs[index].column.compare(records[index][a], records[index][b]);
        if (diff) return diff * specs[index].sign;
    }
    return 0;
}

export function sortedOrder(items, specs, valueOf) {
    const order = items.map((item, index) => index);
    if (!specs.length) return order;
    const records = specs.map(({ column }) =>
        items.map((item, index) => ({ item, value: valueOf(column, index) })));
    return order.sort((a, b) => compareOrder(specs, records, a, b));
}
