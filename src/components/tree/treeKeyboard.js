const KEY_ACTIONS = {
    'ArrowDown': (tree, item) => tree.focusItemNear(item, 1),
    'ArrowUp': (tree, item) => tree.focusItemNear(item, -1),
    'Home': tree => tree.focusFirstItem(),
    'End': tree => tree.focusLastItem(),
    'Enter': (tree, item) => tree.chooseItem(item, 'keyboard'),
    ' ': (tree, item) => tree.chooseItem(item, 'keyboard'),
};

const INWARD = (tree, item) => tree.expandOrEnter(item);
const OUTWARD = (tree, item) => tree.collapseOrLeave(item);

const HORIZONTAL_KEYS = {
    ltr: { ArrowRight: INWARD, ArrowLeft: OUTWARD },
    rtl: { ArrowLeft: INWARD, ArrowRight: OUTWARD },
};

export function treeKeyAction(key, direction) {
    return HORIZONTAL_KEYS[direction][key] ?? KEY_ACTIONS[key];
}
