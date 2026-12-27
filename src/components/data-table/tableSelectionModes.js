import {
    extend, focusOnly, ignore, moveFocus, selectOnly, toggle,
} from '../../core/rowSelection/selectionGestures.js';

export const TABLE_SELECTION_MODES = {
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
