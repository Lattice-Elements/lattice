import { getOverflowAncestors, platform } from '@floating-ui/dom';
import lookup from './lookup.js';

const VIEWPORT = 'clippingAncestors';

function scrollAncestors(anchor) {
    if (!(anchor instanceof Element)) return VIEWPORT;
    return getOverflowAncestors(anchor).filter(ancestor => ancestor instanceof Element);
}

function clipInsets(popup, clip) {
    const box = popup.getBoundingClientRect();
    const insets = [
        clip.y - box.top,
        box.right - (clip.x + clip.width),
        box.bottom - (clip.y + clip.height),
        clip.x - box.left,
    ];
    return insets.map(inset => `${Math.max(0, inset)}px`).join(' ');
}

const viewportBoundary = {
    elements: () => VIEWPORT,
    clip: presenter => {
        presenter.state.popup.style.clipPath = '';
    },
};

const scrollBoundary = {
    elements: presenter => scrollAncestors(presenter.state.anchorElement),
    clip: presenter => {
        const boundary = scrollBoundary.elements(presenter);
        if (boundary === VIEWPORT) return viewportBoundary.clip(presenter);
        const { popup } = presenter.state;
        const clip = platform.getClippingRect({
            element: popup,
            boundary,
            rootBoundary: 'viewport',
            strategy: 'fixed',
        });
        popup.style.clipPath = `inset(${clipInsets(popup, clip)})`;
    },
};

const boundaries = {
    viewport: viewportBoundary,
    scroll: scrollBoundary,
};

function boundaryOf(presenter) {
    return lookup(boundaries, presenter.boundary, viewportBoundary);
}

export function boundaryFor(presenter) {
    return boundaryOf(presenter).elements(presenter);
}

export function clipToBoundary(presenter) {
    boundaryOf(presenter).clip(presenter);
}
