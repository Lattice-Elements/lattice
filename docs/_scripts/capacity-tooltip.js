import { element } from './capacity-dom.js';

const TOOLTIP_ID = 'capacity-tooltip';
const TOOLTIP_GAP = 10;
let tooltip;

export function getTooltip() {
    if (tooltip) return tooltip;
    tooltip = element('div', {
        className: 'capacity-tooltip',
        attributes: { id: TOOLTIP_ID, role: 'tooltip', hidden: '' },
    });
    document.body.append(tooltip);
    return tooltip;
}

function positionTooltip(target) {
    const tip = getTooltip();
    const targetBox = target.getBoundingClientRect();
    const tipBox = tip.getBoundingClientRect();
    const centered = targetBox.left + targetBox.width / 2 - tipBox.width / 2;
    const left = Math.min(
        innerWidth - tipBox.width - TOOLTIP_GAP,
        Math.max(TOOLTIP_GAP, centered),
    );
    const above = targetBox.top - tipBox.height - TOOLTIP_GAP;
    const top = above >= TOOLTIP_GAP ? above : targetBox.bottom + TOOLTIP_GAP;
    tip.style.translate = `${Math.round(left)}px ${Math.round(top)}px`;
}

export function showTooltip(target) {
    const tip = getTooltip();
    tip.textContent = target.dataset.capacityTooltip;
    tip.hidden = false;
    positionTooltip(target);
}

export function hideTooltip() {
    if (tooltip) tooltip.hidden = true;
}

export function describeWithTooltip(target, description) {
    target.dataset.capacityTooltip = description;
    target.setAttribute('aria-describedby', TOOLTIP_ID);
    target.addEventListener('mouseenter', () => showTooltip(target));
    target.addEventListener('mouseleave', hideTooltip);
    target.addEventListener('focus', () => showTooltip(target));
    target.addEventListener('blur', hideTooltip);
    target.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') hideTooltip();
    });
}

export function describeFocusableRow(row, description) {
    row.tabIndex = 0;
    row.setAttribute('aria-label', description);
    describeWithTooltip(row, description);
}
