import { element } from './capacity-dom.js';
import { resultDescription } from './capacity-description.js';
import {
    capacityValue,
    formatCapacity,
    implementationColor,
    label,
} from './capacity-model.js';
import { describeFocusableRow } from './capacity-tooltip.js';

export function renderCapacityBars(root, results, options = {}) {
    const { compact = false, detailed = true } = options;
    const sorted = [...results].sort((a, b) => sortValue(b) - sortValue(a));
    const max = Math.max(0, ...sorted.map((result) => capacityValue(result) ?? 0));
    const list = element('ol', {
        className: compact ? 'capacity-bars capacity-bars-compact' : 'capacity-bars',
        attributes: { 'aria-label': 'Components rendered in under one second' },
    });
    for (const result of sorted)
        list.append(capacityBarRow(result, { max, detailed }));
    root.replaceChildren(list);
}

function sortValue(result) {
    return capacityValue(result) ?? -1;
}

function capacityBarRow(result, { max, detailed }) {
    const value = capacityValue(result);
    const row = element('li', { className: 'capacity-bar-row' });
    row.append(
        element('span', {
            className: 'capacity-bar-name',
            text: label(result.implementation),
        }),
        capacityBarTrack(result, barWidth(value, max)),
        element('strong', {
            className: 'capacity-bar-value',
            text: capacityBarText(result, value),
        }),
    );
    describeFocusableRow(row, resultDescription(result, null, detailed));
    return row;
}

function barWidth(value, max) {
    return value === null || max === 0 ? 0 : value / max * 100;
}

function capacityBarTrack(result, width) {
    const track = element('span', {
        className: 'capacity-bar-track',
        attributes: { 'aria-hidden': 'true' },
    });
    const bar = element('span', { className: 'capacity-bar-fill' });
    bar.style.width = `${width}%`;
    bar.style.backgroundColor = implementationColor(result.implementation);
    track.append(bar);
    return track;
}

function capacityBarText(result, value) {
    if (value === null) return 'N/A';
    const capped = result.status === 'capped' ? ' →' : '';
    return `${formatCapacity(result)}${capped}`;
}
