const BRIDGES = {
    top: (anchor, popup) => [
        [popup.left, popup.bottom], [popup.right, popup.bottom],
        [anchor.right, anchor.top], [anchor.left, anchor.top],
    ],
    bottom: (anchor, popup) => [
        [anchor.left, anchor.bottom], [anchor.right, anchor.bottom],
        [popup.right, popup.top], [popup.left, popup.top],
    ],
    left: (anchor, popup) => [
        [popup.right, popup.top], [anchor.left, anchor.top],
        [anchor.left, anchor.bottom], [popup.right, popup.bottom],
    ],
    right: (anchor, popup) => [
        [anchor.right, anchor.top], [popup.left, popup.top],
        [popup.left, popup.bottom], [anchor.right, anchor.bottom],
    ],
};

function createHoverBridge(document) {
    const bridge = document.createElement('div');
    bridge.setAttribute('data-hover-bridge', '');
    bridge.setAttribute('aria-hidden', 'true');
    return bridge;
}

function attachHoverBridge(presenter) {
    const { state } = presenter;
    state.hoverBridge ??= createHoverBridge(presenter.host.ownerDocument);
    if (!state.hoverBridge.isConnected) state.popup.prepend(state.hoverBridge);
    return state.hoverBridge;
}

function polygon(points) {
    return `polygon(${points.map(([x, y]) => `${x}px ${y}px`).join(', ')})`;
}

export function updateHoverBridge(presenter, placement) {
    if (!presenter.hoverBridge) return presenter.state.hoverBridge?.remove();
    const bridge = attachHoverBridge(presenter);
    const anchorRect = presenter.state.anchorElement.getBoundingClientRect();
    const popupRect = presenter.state.popup.getBoundingClientRect();
    const side = placement.split('-')[0];
    bridge.style.clipPath = polygon(BRIDGES[side](anchorRect, popupRect));
}
