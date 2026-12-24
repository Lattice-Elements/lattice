import { element } from './capacity-dom.js';
import { unavailableDescription } from './capacity-description.js';
import { NUMBER, label } from './capacity-model.js';
import { describeFocusableRow } from './capacity-tooltip.js';

const PHASES = [
    ['Construct', 'constructMs', '#38bdf8'],
    ['Connect', 'connectMs', '#a78bfa'],
    ['Settle', 'settleMs', '#fbbf24'],
    ['Layout & frames', 'layoutAndFramesMs', '#34d399'],
];
const MINIMUM_SCALE_MS = 1000;

export function renderPhaseBars(root, results) {
    const totals = results.map(phaseTotal);
    const max = Math.max(MINIMUM_SCALE_MS, ...totals.filter((total) => total !== null));
    const list = element('ol', { className: 'capacity-phases' });
    for (const [index, result] of results.entries())
        list.append(phaseRow(result, totals[index], max));
    root.replaceChildren(phaseLegend(), list);
}

function phaseTotal(result) {
    if (!result.passing) return null;
    return PHASES.reduce((total, [, key]) => total + result.passing.phases[key], 0);
}

function phaseLegend() {
    const legend = element('ul', {
        className: 'capacity-phase-legend',
        attributes: { 'aria-label': 'Benchmark phases' },
    });
    for (const [name, , color] of PHASES) {
        const item = element('li', { text: name });
        item.style.setProperty('--phase-color', color);
        legend.append(item);
    }
    return legend;
}

function phaseRow(result, total, max) {
    const row = element('li', { className: 'capacity-phase-row' });
    row.append(
        element('span', {
            className: 'capacity-phase-name',
            text: label(result.implementation),
        }),
        phaseScale(result, total, max),
        element('strong', {
            className: 'capacity-phase-value',
            text: result.passing ? `${NUMBER.format(total)} ms` : 'N/A',
        }),
    );
    describeFocusableRow(row, phaseDescription(result));
    return row;
}

function phaseScale(result, total, max) {
    const scale = element('span', {
        className: 'capacity-phase-scale',
        attributes: { 'aria-hidden': 'true' },
    });
    const bar = element('span', { className: 'capacity-phase-total' });
    scale.append(bar);
    if (!result.passing) return scale;
    bar.style.width = `${total / max * 100}%`;
    for (const [, key, color] of PHASES)
        bar.append(phaseSegment(result.passing.phases[key], color));
    return scale;
}

function phaseSegment(duration, color) {
    const segment = element('i', { className: 'capacity-phase-segment' });
    segment.style.flexGrow = duration;
    segment.style.backgroundColor = color;
    return segment;
}

function phaseDescription(result) {
    const name = label(result.implementation);
    if (!result.passing) return unavailableDescription(name);
    const phases = result.passing.phases;
    const details = PHASES
        .map(([phase, key]) => `${phase}: ${NUMBER.format(phases[key])} ms`)
        .join('. ');
    return `${name}, ${NUMBER.format(result.passing.count)} components. ${details}.`;
}
