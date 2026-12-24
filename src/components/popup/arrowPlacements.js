import lookup from './lookup.js';

const ARROW_OVERHANG = 'calc(var(--ltc-popup-arrow-size-diagonal) * -1)';
const CENTERED = 'calc(50% - var(--ltc-popup-arrow-size-diagonal))';
const STATIC_SIDES = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' };
const CLEARED = { top: '', right: '', bottom: '', left: '' };

function pixels(value) {
    return typeof value === 'number' ? `${value}px` : '';
}

function whenMeasured(value, text) {
    return typeof value === 'number' ? text : '';
}

class ArrowContext {
    constructor(presenter) {
        this.presenter = presenter;
        const offset = 'var(--ltc-popup-arrow-padding-offset)';
        this.inset = `calc(${presenter.arrowPadding}px - ${offset})`;
    }

    get rtl() {
        return getComputedStyle(this.presenter.host).direction === 'rtl';
    }

    get startSide() {
        return this.rtl ? 'right' : 'left';
    }

    get endSide() {
        return this.rtl ? 'left' : 'right';
    }
}

const arrowPlacements = {
    anchor: ({ x, y }) => ({ left: pixels(x), top: pixels(y) }),
    center: ({ x, y }) => ({
        left: whenMeasured(x, CENTERED),
        top: whenMeasured(y, CENTERED),
    }),
    start: ({ x, y }, context) => ({
        [context.startSide]: whenMeasured(x, context.inset),
        top: whenMeasured(y, context.inset),
    }),
    end: ({ x, y }, context) => ({
        [context.endSide]: whenMeasured(x, context.inset),
        bottom: whenMeasured(y, context.inset),
    }),
};

export function positionArrow(presenter, placement, data) {
    const arrow = presenter.state.arrow;
    if (!presenter.arrow || !arrow || !data) return;
    const { anchor } = arrowPlacements;
    const place = lookup(arrowPlacements, presenter.arrowPlacement, anchor);
    const staticSide = STATIC_SIDES[placement.split('-')[0]];
    Object.assign(
        arrow.style,
        CLEARED,
        place(data, new ArrowContext(presenter)),
        { [staticSide]: ARROW_OVERHANG }
    );
}
