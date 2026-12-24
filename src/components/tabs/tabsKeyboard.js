const STEP_KEYS = {
    horizontal: { ArrowLeft: -1, ArrowRight: 1 },
    vertical: { ArrowUp: -1, ArrowDown: 1 },
};

const KEY_ACTIONS = {
    'Home': tabs => tabs.focusTab(tabs.enabledTabs[0]),
    'End': tabs => tabs.focusTab(tabs.enabledTabs.at(-1)),
    'Enter': (tabs, tab) => tabs.chooseTab(tab),
    ' ': (tabs, tab) => tabs.chooseTab(tab),
};

function stepAction(step) {
    return (tabs, tab) => tabs.focusTab(tabs.enabledTabNear(tab, step));
}

export function tabKeyAction(key, orientation, flipped) {
    const step = STEP_KEYS[orientation][key];
    if (!step) return KEY_ACTIONS[key];
    return stepAction(flipped ? -step : step);
}
