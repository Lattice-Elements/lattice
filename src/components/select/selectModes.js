import ListboxMode from './ListboxMode.js';
import MenuMode from './MenuMode.js';

const SELECT_MODES = [
    MenuMode,
    ListboxMode,
];

export function selectModeFor(nodes) {
    return SELECT_MODES.find(Mode => Mode.matches(nodes));
}

export function selectModeForItems(items) {
    return SELECT_MODES.find(Mode => Mode.matchesItems(items));
}
