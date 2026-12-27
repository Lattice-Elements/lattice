import { rowKeyAction } from '../../core/rowSelection/rowKeyboard.js';
import { expansionKeyAction } from '../../core/rows/expansionKeyboard.js';
import Typeahead from '../../core/Typeahead.js';

const CHOOSE = (tree, event) => tree.mode.space(tree, event);
const TYPEAHEAD = (tree, event) => tree.focusMatching(event.key);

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
    return expansionKeyAction(event, direction)
        ?? rowKeyAction(event)
        ?? actionIn(COMMANDS, event.key)
        ?? typeaheadAction(event);
}
