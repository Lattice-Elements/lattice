import {
    extend, ignore, moveFocus, selectOnly, toggle,
} from '../../core/rowSelection/selectionGestures.js';

const chooseLeaf = {
    matches: () => true,
    apply: (tree, position) => tree.chooseLeafAt(position),
};

function always() {
    return true;
}

function never() {
    return false;
}

export const TREE_SELECTION_MODES = {
    multiple: {
        pointer: [extend, toggle, selectOnly],
        keyboard: [extend, moveFocus],
        space: tree => tree.toggleAt(tree.tabPosition),
        selectAll: tree => tree.selectAllRows(),
        contextMenu: (tree, position) => tree.selectOnlyAt(position),
        isSelectable: always,
    },
    single: {
        pointer: [selectOnly],
        keyboard: [moveFocus],
        space: tree => tree.selectOnlyAt(tree.tabPosition),
        selectAll: ignore,
        contextMenu: (tree, position) => tree.selectOnlyAt(position),
        isSelectable: always,
    },
    leaf: {
        pointer: [chooseLeaf],
        keyboard: [moveFocus],
        space: tree => tree.chooseLeafAt(tree.tabPosition),
        selectAll: ignore,
        contextMenu: (tree, position) => tree.selectLeafAt(position),
        isSelectable: entry => !entry.isBranch,
    },
    none: {
        pointer: [moveFocus],
        keyboard: [moveFocus],
        space: ignore,
        selectAll: ignore,
        contextMenu: (tree, position) => tree.focusAt(position),
        isSelectable: never,
    },
};
