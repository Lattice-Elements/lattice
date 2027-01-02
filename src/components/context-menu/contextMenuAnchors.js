function pointAnchor(x, y) {
    return { getBoundingClientRect: () => new DOMRect(x, y, 0, 0) };
}

function openedFromKeyboard(event) {
    return event.buttons === 0 && event.button !== 2 && event.pointerType !== 'touch';
}

export function anchorAt(x, y) {
    return pointAnchor(x, y);
}

export function anchorFor(event) {
    if (openedFromKeyboard(event)) return event.target;
    return pointAnchor(event.clientX, event.clientY);
}
