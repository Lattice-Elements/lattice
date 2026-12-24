import {
    arrow, flip, getOverflowAncestors, hide, offset, shift, size,
} from '@floating-ui/dom';
import lookup from './lookup.js';

const AVAILABLE_SIZE_PROPERTIES = {
    width: '--ltc-popup-available-width',
    height: '--ltc-popup-available-height',
};
const AUTO_SIZE_AXES = {
    horizontal: ['width'],
    vertical: ['height'],
    both: ['width', 'height'],
};
const SYNC_AXES = {
    width: ['width'],
    height: ['height'],
    both: ['width', 'height'],
};
const FALLBACK_STRATEGIES = {
    'best-fit': 'bestFit',
    initial: 'initialPlacement',
};

const boundaries = {
    viewport: () => 'clippingAncestors',
    scroll: presenter => scrollBoundary(presenter.state.anchorElement),
};

function scrollBoundary(anchor) {
    if (!(anchor instanceof Element)) return 'clippingAncestors';
    return getOverflowAncestors(anchor).filter(ancestor => ancestor instanceof Element);
}

function boundaryFor(presenter) {
    const boundary = lookup(boundaries, presenter.boundary, boundaries.viewport);
    return boundary(presenter);
}

function offsetMiddleware(presenter) {
    return offset({ mainAxis: presenter.distance, crossAxis: presenter.skidding });
}

function syncMiddleware(presenter) {
    const axes = lookup(SYNC_AXES, presenter.sync);
    if (!axes) return null;
    return size({
        apply: ({ rects, elements }) => {
            syncSize(elements.floating, rects.reference, axes);
        },
    });
}

function syncSize(popup, reference, axes) {
    popup.style.width = axes.includes('width') ? `${reference.width}px` : '';
    popup.style.height = axes.includes('height') ? `${reference.height}px` : '';
}

function fallbackPlacements(presenter) {
    const placements = presenter.flipFallbackPlacements;
    return placements.length ? placements : undefined;
}

function fallbackStrategy(presenter) {
    return lookup(FALLBACK_STRATEGIES, presenter.flipFallbackStrategy, 'bestFit');
}

function flipMiddleware(presenter) {
    if (!presenter.flip) return null;
    return flip({
        boundary: boundaryFor(presenter),
        fallbackPlacements: fallbackPlacements(presenter),
        fallbackStrategy: fallbackStrategy(presenter),
        padding: presenter.flipPadding,
    });
}

function shiftMiddleware(presenter) {
    if (!presenter.shift) return null;
    return shift({ boundary: boundaryFor(presenter), padding: presenter.shiftPadding });
}

function autoSizeMiddleware(presenter) {
    const axes = lookup(AUTO_SIZE_AXES, presenter.autoSize);
    if (!axes) return null;
    return size({
        boundary: boundaryFor(presenter),
        padding: presenter.autoSizePadding,
        apply: ({ availableWidth, availableHeight, elements }) => applyAvailableSize(
            elements.floating,
            axes,
            { width: availableWidth, height: availableHeight }
        ),
    });
}

function applyAvailableSize(popup, axes, available) {
    for (const [axis, property] of Object.entries(AVAILABLE_SIZE_PROPERTIES)) {
        if (!axes.includes(axis)) {
            popup.style.removeProperty(property);
            continue;
        }
        popup.style.setProperty(property, `${Math.max(0, available[axis])}px`);
    }
}

function arrowMiddleware(presenter) {
    if (!presenter.arrow || !presenter.state.arrow) return null;
    return arrow({ element: presenter.state.arrow, padding: presenter.arrowPadding });
}

function hideMiddleware() {
    return hide({ strategy: 'referenceHidden' });
}

const middlewareFactories = [
    offsetMiddleware,
    syncMiddleware,
    flipMiddleware,
    shiftMiddleware,
    autoSizeMiddleware,
    arrowMiddleware,
    hideMiddleware,
];

export function createMiddleware(presenter) {
    return middlewareFactories.map(create => create(presenter)).filter(Boolean);
}

export function resetSyncedSize(popup) {
    popup.style.width = '';
    popup.style.height = '';
}

export function resetAvailableSize(popup) {
    for (const property of Object.values(AVAILABLE_SIZE_PROPERTIES))
        popup.style.removeProperty(property);
}
