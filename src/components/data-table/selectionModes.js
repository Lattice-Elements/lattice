function isAdditive(event) {
    return Boolean(event.ctrlKey || event.metaKey);
}

const extend = {
    matches: event => Boolean(event.shiftKey),
    apply: (table, position, event) => table.extendTo(position, isAdditive(event)),
};

const toggle = {
    matches: isAdditive,
    apply: (table, position) => table.toggleAt(position),
};

const focusOnly = {
    matches: isAdditive,
    apply: (table, position) => table.focusAt(position),
};

const selectOnly = {
    matches: () => true,
    apply: (table, position) => table.selectOnlyAt(position),
};

const moveFocus = {
    matches: () => true,
    apply: (table, position) => table.focusAt(position),
};

function ignore() {}

const SELECTION_MODES = {
    multiple: {
        pointer: [extend, toggle, selectOnly],
        keyboard: [extend, focusOnly, selectOnly],
        space: table => table.toggleAt(table.tabPosition),
        selectAll: table => table.selectAllRows(),
    },
    single: {
        pointer: [selectOnly],
        keyboard: [selectOnly],
        space: table => table.selectOnlyAt(table.tabPosition),
        selectAll: ignore,
    },
    none: {
        pointer: [moveFocus],
        keyboard: [moveFocus],
        space: ignore,
        selectAll: ignore,
    },
};

export function selectionModeFor(name) {
    if (!Object.hasOwn(SELECTION_MODES, name)) return SELECTION_MODES.single;
    return SELECTION_MODES[name];
}

export function gestureFor(gestures, event) {
    return gestures.find(gesture => gesture.matches(event));
}
