const SELECT_ALL_KEY = 'a';

const NAVIGATION_TARGETS = {
    ArrowDown: owner => owner.tabPosition + 1,
    ArrowUp: owner => owner.tabPosition - 1,
    Home: () => 0,
    End: owner => owner.rowCount - 1,
    PageDown: owner => owner.tabPosition + owner.pageSize,
    PageUp: owner => owner.tabPosition - owner.pageSize,
};

function isSelectAll(event) {
    return (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === SELECT_ALL_KEY;
}

function selectAll(owner) {
    owner.mode.selectAll(owner);
}

function navigation(target) {
    return (owner, event) => owner.navigateTo(target(owner), event);
}

export function rowKeyAction(event) {
    if (isSelectAll(event)) return selectAll;
    if (!Object.hasOwn(NAVIGATION_TARGETS, event.key)) return null;
    return navigation(NAVIGATION_TARGETS[event.key]);
}
