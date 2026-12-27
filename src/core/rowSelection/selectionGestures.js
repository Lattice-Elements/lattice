function isAdditive(event) {
    return Boolean(event.ctrlKey || event.metaKey);
}

export const extend = {
    matches: event => Boolean(event.shiftKey),
    apply: (owner, position, event) => owner.extendTo(position, isAdditive(event)),
};

export const toggle = {
    matches: isAdditive,
    apply: (owner, position) => owner.toggleAt(position),
};

export const focusOnly = {
    matches: isAdditive,
    apply: (owner, position) => owner.focusAt(position),
};

export const selectOnly = {
    matches: () => true,
    apply: (owner, position) => owner.selectOnlyAt(position),
};

export const moveFocus = {
    matches: () => true,
    apply: (owner, position) => owner.focusAt(position),
};

export function ignore() {}

export function gestureFor(gestures, event) {
    return gestures.find(gesture => gesture.matches(event));
}

export function selectionModeFor(modes, name) {
    return Object.hasOwn(modes, name) ? modes[name] : modes.single;
}
