const INWARD = owner => owner.expandOrEnter('keyboard');
const OUTWARD = owner => owner.collapseOrLeave('keyboard');

const HORIZONTAL_KEYS = {
    ltr: { ArrowRight: INWARD, ArrowLeft: OUTWARD },
    rtl: { ArrowLeft: INWARD, ArrowRight: OUTWARD },
};

export function expansionKeyAction(event, direction) {
    const actions = HORIZONTAL_KEYS[direction];
    return Object.hasOwn(actions, event.key) ? actions[event.key] : null;
}
