import { element } from './capacity-dom.js';
import { resultDescription, unitLabel } from './capacity-description.js';
import { handleHeatmapKeys } from './capacity-heatmap-keys.js';
import { label } from './capacity-model.js';
import { describeWithTooltip } from './capacity-tooltip.js';

const LEVELS = [
    { minimum: 85, name: 'best', bright: true },
    { minimum: 62, name: 'high', bright: true },
    { minimum: 35, name: 'medium', bright: false },
    { minimum: -Infinity, name: 'low', bright: false },
];

export function renderHeatmap(root, model, unit, selectedComponent, onSelect) {
    const context = { model, unit, selectedComponent, onSelect, buttons: [] };
    const table = element('table', { className: 'capacity-heatmap' });
    table.append(heatmapCaption(unit), heatmapHead(model), heatmapBody(context));
    for (const button of context.buttons) {
        button.addEventListener('keydown', (event) =>
            handleHeatmapKeys(event, context.buttons));
    }
    root.replaceChildren(table, heatmapLegend());
    updateHeatmapSelection(root, selectedComponent);
}

export function updateHeatmapSelection(root, selectedComponent) {
    for (const row of root.querySelectorAll('tr[data-component]')) {
        const selected = row.dataset.component === selectedComponent;
        row.toggleAttribute('data-selected', selected);
        for (const button of row.querySelectorAll('button'))
            button.setAttribute('aria-pressed', String(selected));
    }
}

function heatmapCaption(unit) {
    return element('caption', {
        className: 'visually-hidden',
        text: `Library comparison by component, shown as ${unitLabel(unit)}`,
    });
}

function heatmapHead(model) {
    const head = element('thead');
    const row = element('tr');
    row.append(element('th', { attributes: { scope: 'col' } }));
    for (const implementation of model.implementations) {
        row.append(element('th', {
            text: label(implementation),
            attributes: { scope: 'col' },
        }));
    }
    head.append(row);
    return head;
}

function heatmapBody(context) {
    const body = element('tbody');
    for (const [rowIndex, component] of context.model.components.entries())
        body.append(heatmapRow(context, component, rowIndex));
    return body;
}

function heatmapRow(context, component, rowIndex) {
    const row = element('tr', { attributes: { 'data-component': component } });
    row.append(element('th', { text: label(component), attributes: { scope: 'row' } }));
    for (const [columnIndex, implementation] of context.model.implementations.entries()) {
        const result = context.model.result(component, implementation);
        const cell = result
            ? resultCell(context, result, [rowIndex, columnIndex])
            : missingCell(implementation);
        row.append(cell);
    }
    return row;
}

function missingCell(implementation) {
    return element('td', {
        className: 'capacity-heatmap-missing',
        text: '—',
        attributes: { 'aria-label': `${label(implementation)} not measured` },
    });
}

function resultCell(context, result, [row, column]) {
    const relative = context.model.relative(result, context.unit);
    const description = resultDescription(result, context.unit, relative);
    const button = element('button', {
        className: cellClassName(relative),
        text: cellText(result, relative),
        attributes: {
            type: 'button',
            'aria-label': description,
            'aria-pressed': String(result.component === context.selectedComponent),
            'data-row': row,
            'data-column': column,
        },
    });
    button.tabIndex = context.buttons.length ? -1 : 0;
    button.addEventListener('click', () => context.onSelect(result.component));
    describeWithTooltip(button, description);
    context.buttons.push(button);
    const cell = element('td');
    cell.append(button);
    return cell;
}

function cellClassName(relative) {
    if (relative === null) return 'capacity-heatmap-cell capacity-heatmap-unsupported';
    const level = LEVELS.find(({ minimum }) => relative >= minimum);
    const bright = level.bright ? ' capacity-heatmap-bright' : '';
    return `capacity-heatmap-cell capacity-level-${level.name}${bright}`;
}

function cellText(result, relative) {
    if (relative === null) return 'N/A';
    const capped = result.status === 'capped' ? '↑' : '';
    return `${Math.round(relative)}%${capped}`;
}

function heatmapLegend() {
    const legend = element('div', {
        className: 'capacity-heatmap-legend',
        attributes: { 'aria-hidden': 'true' },
    });
    legend.append(
        element('span', { text: 'Lower' }),
        element('i'),
        element('span', { text: 'Best observed' }),
    );
    return legend;
}
