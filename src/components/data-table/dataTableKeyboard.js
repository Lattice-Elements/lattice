import { rowKeyAction } from '../../core/rowSelection/rowKeyboard.js';

const COMMANDS = {
    ' ': (table, event) => table.mode.space(table, event),
};

function commandAction(event) {
    return Object.hasOwn(COMMANDS, event.key) ? COMMANDS[event.key] : null;
}

export function dataTableKeyAction(event) {
    return rowKeyAction(event) ?? commandAction(event);
}
