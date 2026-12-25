import { element } from './capacity-dom.js';
import { unitLabel } from './capacity-description.js';
import { handleHeatmapKeys } from './capacity-heatmap-keys.js';
import { logScale } from './capacity-log-scale.js';
import {
    COMPACT,
    capacityValue,
    formatCapacity,
    implementationColor,
    label,
} from './capacity-model.js';
import { describeWithTooltip } from './capacity-tooltip.js';

const SHAPES = {
    lattice: 'circle',
    'lattice-provisioned': 'star',
    shoelace: 'square',
    'web-awesome': 'diamond',
    spectrum: 'triangle',
    ui5: 'triangle-down',
    lion: 'ring',
};

export function renderDotPlot(root, model, unit, selectedComponent, onSelect) {
    const rows = plotRows(model, unit);
    const scale = logScale(rows.flatMap((row) => row.points.map((point) => point.value)));
    const context = { model, unit, scale, onSelect, buttons: [] };
    const plot = element('div', { className: 'capacity-dots' });
    plot.append(dotLegend(model), dotAxis(scale), dotRows(context, rows));
    for (const button of context.buttons) {
        button.addEventListener('keydown', (event) =>
            handleHeatmapKeys(event, context.buttons));
    }
    root.replaceChildren(plot);
    updateDotPlotSelection(root, selectedComponent);
}

export function updateDotPlotSelection(root, selectedComponent) {
    for (const button of root.querySelectorAll('.capacity-dots-row')) {
        const selected = button.dataset.component === selectedComponent;
        button.toggleAttribute('data-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
    }
}

function plotRows(model, unit) {
    const [primary] = model.implementations;
    return model.components
        .map((component) => ({
            component,
            points: componentPoints(model, component, unit),
        }))
        .filter((row) => row.points.length)
        .sort((a, b) => leadValue(b, primary) - leadValue(a, primary));
}

function componentPoints(model, component, unit) {
    const points = [];
    for (const implementation of model.implementations) {
        const result = model.result(component, implementation);
        const value = capacityValue(result, unit);
        if (value === null) continue;
        points.push({ implementation, result, value });
    }
    return points;
}

function leadValue(row, primary) {
    const lead = row.points.find((point) => point.implementation === primary);
    return lead?.value ?? Math.max(...row.points.map((point) => point.value));
}

function dotLegend(model) {
    const legend = element('ul', {
        className: 'capacity-dots-legend',
        attributes: { 'aria-label': 'Libraries' },
    });
    for (const implementation of model.implementations) {
        const item = element('li');
        item.append(dotMark(implementation), label(implementation));
        legend.append(item);
    }
    return legend;
}

function dotMark(implementation) {
    const mark = element('span', {
        className: 'capacity-dot',
        attributes: {
            'data-shape': SHAPES[implementation] ?? 'circle',
            'aria-hidden': 'true',
        },
    });
    mark.style.setProperty('--capacity-dot-color', implementationColor(implementation));
    return mark;
}

function dotAxis(scale) {
    const axis = element('div', {
        className: 'capacity-dots-axis',
        attributes: { 'aria-hidden': 'true' },
    });
    const ticks = element('div', { className: 'capacity-dots-scale' });
    for (const tick of scale.ticks)
        ticks.append(positioned('span', COMPACT.format(tick), scale.position(tick)));
    axis.append(element('span'), ticks);
    return axis;
}

function positioned(name, text, left) {
    const node = element(name, { text });
    node.style.left = `${left}%`;
    return node;
}

function dotRows(context, rows) {
    const body = element('div', { className: 'capacity-dots-body' });
    const list = element('ol', { className: 'capacity-dots-rows' });
    for (const [index, row] of rows.entries()) {
        const item = element('li');
        item.append(dotRow(context, row, index));
        list.append(item);
    }
    body.append(gridlines(context.scale), list);
    return body;
}

function gridlines(scale) {
    const lines = element('div', {
        className: 'capacity-dots-gridlines',
        attributes: { 'aria-hidden': 'true' },
    });
    for (const tick of scale.ticks)
        lines.append(positioned('span', '', scale.position(tick)));
    return lines;
}

function dotRow(context, row, index) {
    const description = rowDescription(row, context.unit);
    const button = element('button', {
        className: 'capacity-dots-row',
        attributes: {
            type: 'button',
            'aria-label': description,
            'data-component': row.component,
            'data-row': index,
            'data-column': 0,
        },
    });
    button.tabIndex = index ? -1 : 0;
    button.append(
        element('span', { className: 'capacity-dots-name', text: label(row.component) }),
        dotTrack(row, context.scale),
    );
    button.addEventListener('click', () => context.onSelect(row.component));
    describeWithTooltip(button, description);
    context.buttons.push(button);
    return button;
}

function dotTrack(row, scale) {
    const track = element('span', {
        className: 'capacity-dots-track',
        attributes: { 'aria-hidden': 'true' },
    });
    const positions = row.points.map((point) => scale.position(point.value));
    const range = element('span', { className: 'capacity-dots-range' });
    range.style.left = `${Math.min(...positions)}%`;
    range.style.width = `${Math.max(...positions) - Math.min(...positions)}%`;
    track.append(range);
    for (const point of [...row.points].reverse())
        track.append(...pointMarks(point, scale.position(point.value)));
    return track;
}

function pointMarks(point, left) {
    const mark = dotMark(point.implementation);
    mark.style.left = `${left}%`;
    if (point.result.status !== 'capped') return [mark];
    const capped = positioned('span', '→', left);
    capped.className = 'capacity-dot-capped';
    return [mark, capped];
}

function rowDescription(row, unit) {
    const lines = [...row.points]
        .sort((a, b) => b.value - a.value)
        .map((point) => pointDescription(point, unit));
    const heading = `${label(row.component)}, ${unitLabel(unit)} `
        + 'rendered in under one second.';
    return [heading, ...lines].join('\n');
}

function pointDescription(point, unit) {
    return `${label(point.implementation)}: ${formatCapacity(point.result, unit)}`;
}
