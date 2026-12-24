import { arrow, flip, hide, offset, shift, size } from '@floating-ui/dom';
import { boundaryFor } from './boundaries.js';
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
const SYNC_PROPERTIES = {
    width: ['width'],
    height: ['height'],
    both: ['width', 'height'],
    'min-width': ['minWidth'],
    'min-height': ['minHeight'],
    'min-both': ['minWidth', 'minHeight'],
};
const SYNCED_DIMENSIONS = {
    width: 'width',
    height: 'height',
    minWidth: 'width',
    minHeight: 'height',
};
const FALLBACK_STRATEGIES = {
    'best-fit': 'bestFit',
    initial: 'initialPlacement',
};

function offsetMiddleware(presenter) {
    return offset({ mainAxis: presenter.distance, crossAxis: presenter.skidding });
}

function syncMiddleware(presenter) {
    const properties = lookup(SYNC_PROPERTIES, presenter.sync);
    if (!properties) return null;
    return size({
        apply: ({ rects, elements }) => {
            syncSize(elements.floating, rects.reference, properties);
        },
    });
}

function syncSize(popup, reference, properties) {
    for (const [property, dimension] of Object.entries(SYNCED_DIMENSIONS)) {
        const synced = properties.includes(property);
        popup.style[property] = synced ? `${reference[dimension]}px` : '';
    }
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
    for (const property of Object.keys(SYNCED_DIMENSIONS))
        popup.style[property] = '';
}

export function resetAvailableSize(popup) {
    for (const property of Object.values(AVAILABLE_SIZE_PROPERTIES))
        popup.style.removeProperty(property);
}
