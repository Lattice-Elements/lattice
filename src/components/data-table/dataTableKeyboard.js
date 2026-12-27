import { rowKeyAction } from '../../core/rowSelection/rowKeyboard.js';
import Typeahead from '../../core/Typeahead.js';

const COMMANDS = {
    ' ': (table, event) => table.mode.space(table, event),
};

const TYPEAHEAD = (table, event) => table.focusMatching(event.key);

function commandAction(event) {
    return Object.hasOwn(COMMANDS, event.key) ? COMMANDS[event.key] : null;
}

function typeaheadAction(event) {
    return Typeahead.accepts(event) ? TYPEAHEAD : null;
}

export function dataTableKeyAction(event) {
    return rowKeyAction(event) ?? commandAction(event) ?? typeaheadAction(event);
}
