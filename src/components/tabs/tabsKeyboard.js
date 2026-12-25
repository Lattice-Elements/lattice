const STEP_KEYS = {
    horizontal: { ArrowLeft: -1, ArrowRight: 1 },
    vertical: { ArrowUp: -1, ArrowDown: 1 },
};

const KEY_ACTIONS = {
    'Home': tabs => tabs.focusFirstItem(),
    'End': tabs => tabs.focusLastItem(),
    'Enter': (tabs, tab) => tabs.chooseTab(tab, 'keyboard'),
    ' ': (tabs, tab) => tabs.chooseTab(tab, 'keyboard'),
    'Delete': (tabs, tab) => tabs.closeTab(tab, 'keyboard'),
};

function stepAction(step) {
    return (tabs, tab) => tabs.focusItemNear(tab, step);
}

export function tabKeyAction(key, orientation, flipped) {
    const step = STEP_KEYS[orientation][key];
    if (!step) return KEY_ACTIONS[key];
    return stepAction(flipped ? -step : step);
}
