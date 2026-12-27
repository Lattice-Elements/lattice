import { rowKeyAction } from '../../core/rowSelection/rowKeyboard.js';
import Typeahead from '../../core/Typeahead.js';

const INWARD = tree => tree.expandOrEnter('keyboard');
const OUTWARD = tree => tree.collapseOrLeave('keyboard');
const CHOOSE = (tree, event) => tree.mode.space(tree, event);
const TYPEAHEAD = (tree, event) => tree.focusMatching(event.key);

const HORIZONTAL_KEYS = {
    ltr: { ArrowRight: INWARD, ArrowLeft: OUTWARD },
    rtl: { ArrowLeft: INWARD, ArrowRight: OUTWARD },
};

const COMMANDS = {
    ' ': CHOOSE,
    Enter: CHOOSE,
};

function actionIn(actions, key) {
    return Object.hasOwn(actions, key) ? actions[key] : null;
}

function typeaheadAction(event) {
    return Typeahead.accepts(event) ? TYPEAHEAD : null;
}

export function dataTreeKeyAction(event, direction) {
    return actionIn(HORIZONTAL_KEYS[direction], event.key)
        ?? rowKeyAction(event)
        ?? actionIn(COMMANDS, event.key)
        ?? typeaheadAction(event);
}
