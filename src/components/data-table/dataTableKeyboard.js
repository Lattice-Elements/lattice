const SELECT_ALL_KEY = 'a';

const NAVIGATION_TARGETS = {
    ArrowDown: table => table.tabPosition + 1,
    ArrowUp: table => table.tabPosition - 1,
    Home: () => 0,
    End: table => table.rowCount - 1,
    PageDown: table => table.tabPosition + table.pageSize,
    PageUp: table => table.tabPosition - table.pageSize,
};

const COMMANDS = {
    ' ': (table, event) => table.mode.space(table, event),
};

function isSelectAll(event) {
    return (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === SELECT_ALL_KEY;
}

function navigation(target) {
    return (table, event) => table.navigateTo(target(table), event);
}

export function dataTableKeyAction(event) {
    if (isSelectAll(event)) return table => table.mode.selectAll(table);
    if (Object.hasOwn(NAVIGATION_TARGETS, event.key))
        return navigation(NAVIGATION_TARGETS[event.key]);
    return Object.hasOwn(COMMANDS, event.key) ? COMMANDS[event.key] : null;
}
