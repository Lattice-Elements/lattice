import Typeahead from '../../core/Typeahead.js';

const KEY_ACTIONS = {
    'ArrowDown': (tree, item) => tree.focusItemNear(item, 1),
    'ArrowUp': (tree, item) => tree.focusItemNear(item, -1),
    'Home': tree => tree.focusFirstItem(),
    'End': tree => tree.focusLastItem(),
    'Enter': (tree, item) => tree.chooseItem(item, 'keyboard'),
    ' ': (tree, item) => tree.chooseItem(item, 'keyboard'),
};

const TYPEAHEAD = (tree, item, key) => tree.focusMatchingItem(key);

const INWARD = (tree, item) => tree.expandOrEnter(item);
const OUTWARD = (tree, item) => tree.collapseOrLeave(item);

const HORIZONTAL_KEYS = {
    ltr: { ArrowRight: INWARD, ArrowLeft: OUTWARD },
    rtl: { ArrowLeft: INWARD, ArrowRight: OUTWARD },
};

function typeaheadAction(event) {
    return Typeahead.accepts(event) ? TYPEAHEAD : null;
}

export function treeKeyAction(event, direction) {
    const { key } = event;
    return HORIZONTAL_KEYS[direction][key] ?? KEY_ACTIONS[key] ?? typeaheadAction(event);
}
