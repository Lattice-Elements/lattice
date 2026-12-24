import { element } from './capacity-dom.js';
import { resultDescription, unitLabel } from './capacity-description.js';
import { capacityValue, formatCapacity, label } from './capacity-model.js';
import { describeFocusableRow } from './capacity-tooltip.js';

const IMPLEMENTATION_COLORS = {
    lattice: '#38bdf8',
    lion: '#fb7185',
    shoelace: '#a78bfa',
    spectrum: '#fbbf24',
    ui5: '#34d399',
    'web-awesome': '#f97316',
};

export function renderCapacityBars(root, results, unit, options = {}) {
    const { compact = false, detailed = true } = options;
    const sorted = [...results].sort((a, b) => sortValue(b, unit) - sortValue(a, unit));
    const max = Math.max(0, ...sorted.map((result) => capacityValue(result, unit) ?? 0));
    const list = element('ol', {
        className: compact ? 'capacity-bars capacity-bars-compact' : 'capacity-bars',
        attributes: { 'aria-label': `Results shown as ${unitLabel(unit)}` },
    });
    for (const result of sorted)
        list.append(capacityBarRow(result, { unit, max, detailed }));
    root.replaceChildren(list);
}

function sortValue(result, unit) {
    return capacityValue(result, unit) ?? -1;
}

function capacityBarRow(result, { unit, max, detailed }) {
    const value = capacityValue(result, unit);
    const row = element('li', { className: 'capacity-bar-row' });
    row.append(
        element('span', {
            className: 'capacity-bar-name',
            text: label(result.implementation),
        }),
        capacityBarTrack(result, barWidth(value, max)),
        element('strong', {
            className: 'capacity-bar-value',
            text: capacityBarText(result, unit, value),
        }),
    );
    describeFocusableRow(row, resultDescription(result, unit, null, detailed));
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
    bar.style.backgroundColor = IMPLEMENTATION_COLORS[result.implementation];
    track.append(bar);
    return track;
}

function capacityBarText(result, unit, value) {
    if (value === null) return 'N/A';
    const capped = result.status === 'capped' ? ' →' : '';
    return `${formatCapacity(result, unit)}${capped}`;
}
