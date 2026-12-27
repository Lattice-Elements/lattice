function isAdditive(event) {
    return event.ctrlKey || event.metaKey;
}

function ascending(column) {
    return { column, direction: 'ascending' };
}

function descending(column) {
    return { column, direction: 'descending' };
}

function toggleColumn(sort, column) {
    const next = [];
    for (const entry of sort) {
        if (entry.column !== column) {
            next.push(entry);
            continue;
        }
        if (entry.direction === 'ascending') next.push(descending(column));
    }
    return next;
}

const SORT_GESTURES = [
    {
        matches: (sort, column) => sort.some(entry => entry.column === column),
        apply: toggleColumn,
    },
    {
        matches: (sort, column, event) => event.shiftKey,
        apply: (sort, column) => [ascending(column), ...sort],
    },
    {
        matches: (sort, column, event) => isAdditive(event),
        apply: (sort, column) => [...sort, ascending(column)],
    },
    {
        matches: () => true,
        apply: (sort, column) => [ascending(column)],
    },
];

export function nextSort(sort, column, event) {
    const matches = candidate => candidate.matches(sort, column, event);
    const gesture = SORT_GESTURES.find(matches);
    return gesture.apply(sort, column);
}
