function compareRange(specs, records, range, a, b) {
    for (let index = range.from; index < range.to; index++) {
        const diff = specs[index].column.compare(records[index][a], records[index][b]);
        if (diff) return diff * specs[index].sign;
    }
    return 0;
}

function recordsFor(items, specs, valueOf) {
    return specs.map(({ column }) =>
        items.map((item, index) => ({ item, value: valueOf(column, index) })));
}

function sortRuns(order, sameRun, compare) {
    const sorted = [];
    let start = 0;
    for (let index = 1; index <= order.length; index++) {
        if (index < order.length && sameRun(order[index - 1], order[index])) continue;
        sorted.push(...order.slice(start, index).sort(compare));
        start = index;
    }
    return sorted;
}

function sourcePrefixLength(specs) {
    const index = specs.findIndex(spec => !spec.column.sortedBySource);
    return index < 0 ? specs.length : index;
}

export function sortedOrder(items, specs, valueOf) {
    const order = items.map((item, index) => index);
    const sourced = sourcePrefixLength(specs);
    if (sourced === specs.length) return order;
    const records = recordsFor(items, specs, valueOf);
    const local = { from: sourced, to: specs.length };
    const compare = (a, b) => compareRange(specs, records, local, a, b);
    if (!sourced) return order.sort(compare);
    const source = { from: 0, to: sourced };
    const sameRun = (a, b) => !compareRange(specs, records, source, a, b);
    return sortRuns(order, sameRun, compare);
}
