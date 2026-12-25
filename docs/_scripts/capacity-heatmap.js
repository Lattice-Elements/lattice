import { element } from './capacity-dom.js';
import { resultDescription, unitLabel } from './capacity-description.js';
import { handleHeatmapKeys } from './capacity-heatmap-keys.js';
import { isVariant, label } from './capacity-model.js';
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
    root.replaceChildren(table, heatmapLegend(model));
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
    for (const implementation of model.columns) {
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
    for (const implementation of context.model.columns) {
        const results = columnResults(context.model, component, implementation);
        const cell = results.length
            ? resultCell(context, results, rowIndex)
            : missingCell(implementation);
        row.append(cell);
    }
    return row;
}

function columnResults(model, component, implementation) {
    return [implementation, ...model.variants(implementation)]
        .map((candidate) => model.result(component, candidate))
        .filter(Boolean);
}

function missingCell(implementation) {
    return element('td', {
        className: 'capacity-heatmap-missing',
        text: '—',
        attributes: { 'aria-label': `${label(implementation)} not measured` },
    });
}

function resultCell(context, results, row) {
    const buttons = results.map((result) => resultButton(context, result, row));
    const cell = element('td');
    if (buttons.length === 1) {
        cell.append(...buttons);
        return cell;
    }
    const pair = element('div', { className: 'capacity-heatmap-pair' });
    pair.append(...buttons);
    cell.append(pair);
    return cell;
}

function resultButton(context, result, row) {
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
            'data-column': context.model.implementations.indexOf(result.implementation),
        },
    });
    button.tabIndex = context.buttons.length ? -1 : 0;
    button.addEventListener('click', () => context.onSelect(result.component));
    describeWithTooltip(button, description);
    context.buttons.push(button);
    return button;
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
    const variant = isVariant(result.implementation) ? '★ ' : '';
    return `${variant}${Math.round(relative)}%${capped}`;
}

function heatmapLegend(model) {
    const legend = element('div', {
        className: 'capacity-heatmap-legend',
        attributes: { 'aria-hidden': 'true' },
    });
    legend.append(
        element('span', { text: 'Lower' }),
        element('i'),
        element('span', { text: 'Best observed' }),
    );
    if (model.implementations.some(isVariant))
        legend.append(element('span', { text: '★ Lattice provisioned' }));
    return legend;
}
