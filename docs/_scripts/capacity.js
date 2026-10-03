import {
    NUMBER,
    capacityValue,
    createCapacityModel,
    formatCapacity,
    label,
} from './capacity-model.js';

const IMPLEMENTATION_COLORS = {
    lattice: '#38bdf8',
    lion: '#fb7185',
    shoelace: '#a78bfa',
    spectrum: '#fbbf24',
    ui5: '#34d399',
    'web-awesome': '#f97316',
};
const PHASES = [
    ['Construct', 'constructMs', '#38bdf8'],
    ['Connect', 'connectMs', '#a78bfa'],
    ['Settle', 'settleMs', '#fbbf24'],
    ['Layout & frames', 'layoutAndFramesMs', '#34d399'],
];
const REPORT_URL = './assets/capacity-results.json';
let reportPromise;
let tooltip;

function element(name, options = {}) {
    const node = document.createElement(name);
    if (options.className) node.className = options.className;
    if (options.text !== undefined) node.textContent = options.text;
    for (const [name, value] of Object.entries(options.attributes ?? {}))
        node.setAttribute(name, value);
    return node;
}

function loadCapacityReport() {
    reportPromise ??= fetch(REPORT_URL).then(async (response) => {
        if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
        return createCapacityModel(await response.json());
    });
    return reportPromise;
}

function getTooltip() {
    if (tooltip) return tooltip;
    tooltip = element('div', {
        className: 'capacity-tooltip',
        attributes: { id: 'capacity-tooltip', role: 'tooltip', hidden: '' },
    });
    document.body.append(tooltip);
    return tooltip;
}

function positionTooltip(target) {
    const tip = getTooltip();
    const targetBox = target.getBoundingClientRect();
    const tipBox = tip.getBoundingClientRect();
    const gap = 10;
    const left = Math.min(
        innerWidth - tipBox.width - gap,
        Math.max(gap, targetBox.left + targetBox.width / 2 - tipBox.width / 2),
    );
    const above = targetBox.top - tipBox.height - gap;
    const top = above >= gap ? above : targetBox.bottom + gap;
    tip.style.translate = `${Math.round(left)}px ${Math.round(top)}px`;
}

function showTooltip(target) {
    const tip = getTooltip();
    tip.textContent = target.dataset.capacityTooltip;
    tip.hidden = false;
    positionTooltip(target);
}

function hideTooltip() {
    if (tooltip) tooltip.hidden = true;
}

function describeWithTooltip(target, description) {
    target.dataset.capacityTooltip = description;
    target.setAttribute('aria-describedby', 'capacity-tooltip');
    target.addEventListener('mouseenter', () => showTooltip(target));
    target.addEventListener('mouseleave', hideTooltip);
    target.addEventListener('focus', () => showTooltip(target));
    target.addEventListener('blur', hideTooltip);
    target.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') hideTooltip();
    });
}

function unitLabel(unit) {
    return unit === 'dom' ? 'DOM elements' : 'components';
}

function resultDescription(result, unit, relative, detailed = true) {
    const heading = `${label(result.implementation)} · ${label(result.component)}`;
    if (!result.passing) return `${heading}. No comparable result is available.`;
    const percent = relative == null ? '' : ` ${Math.round(relative)}% of the best observed.`;
    const resultText = `${heading}. ${formatCapacity(result, unit)} ${unitLabel(unit)} rendered in under one second.${percent}`;
    if (!detailed) return resultText;
    return `${resultText} Median time: ${NUMBER.format(result.passing.median)} milliseconds. ` +
        `95% of runs completed within ${NUMBER.format(result.passing.p95)} milliseconds.`;
}

function updateHeatmapSelection(root, selectedComponent) {
    root.querySelectorAll('tr[data-component]').forEach((row) => {
        const selected = row.dataset.component === selectedComponent;
        row.toggleAttribute('data-selected', selected);
        row.querySelectorAll('button').forEach((button) =>
            button.setAttribute('aria-pressed', String(selected)));
    });
}

function handleHeatmapKeys(event, buttons) {
    const directions = {
        ArrowLeft: [0, -1], ArrowRight: [0, 1],
        ArrowUp: [-1, 0], ArrowDown: [1, 0],
    };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const current = event.currentTarget;
    let row = Number(current.dataset.row);
    let column = Number(current.dataset.column);
    let next;
    while (!next) {
        row += direction[0];
        column += direction[1];
        next = buttons.find((button) =>
            Number(button.dataset.row) === row && Number(button.dataset.column) === column);
        if (row < 0 || column < 0) return;
        if (row > Number(buttons.at(-1).dataset.row) ||
            column > Math.max(...buttons.map((button) => Number(button.dataset.column)))) return;
    }
    buttons.forEach((button) => button.tabIndex = -1);
    next.tabIndex = 0;
    next.focus();
    setTimeout(() => {
        if (document.activeElement === next) showTooltip(next);
    });
}

function renderHeatmap(root, model, unit, selectedComponent, onSelect) {
    const table = element('table', { className: 'capacity-heatmap' });
    const caption = element('caption', {
        className: 'visually-hidden',
        text: `Library comparison by component, shown as ${unitLabel(unit)}`,
    });
    const head = element('thead');
    const headingRow = element('tr');
    headingRow.append(element('th', { attributes: { scope: 'col' } }));
    for (const implementation of model.implementations)
        headingRow.append(element('th', { text: label(implementation), attributes: { scope: 'col' } }));
    head.append(headingRow);

    const body = element('tbody');
    const buttons = [];
    for (const [rowIndex, component] of model.components.entries()) {
        const row = element('tr', { attributes: { 'data-component': component } });
        row.append(element('th', { text: label(component), attributes: { scope: 'row' } }));
        for (const [columnIndex, implementation] of model.implementations.entries()) {
            const cell = element('td');
            const result = model.result(component, implementation);
            if (!result) {
                cell.className = 'capacity-heatmap-missing';
                cell.textContent = '—';
                cell.setAttribute('aria-label', `${label(implementation)} not measured`);
                row.append(cell);
                continue;
            }

            const relative = model.relative(result, unit);
            const level = relative === null ? null
                : relative >= 85 ? 'best'
                    : relative >= 62 ? 'high'
                        : relative >= 35 ? 'medium' : 'low';
            const button = element('button', {
                className: relative === null
                    ? 'capacity-heatmap-cell capacity-heatmap-unsupported'
                    : `capacity-heatmap-cell capacity-level-${level} ${relative >= 62 ? 'capacity-heatmap-bright' : ''}`,
                text: relative === null ? 'N/A' : `${Math.round(relative)}%${result.status === 'capped' ? '↑' : ''}`,
                attributes: {
                    type: 'button',
                    'aria-label': resultDescription(result, unit, relative),
                    'aria-pressed': String(component === selectedComponent),
                    'data-row': rowIndex,
                    'data-column': columnIndex,
                },
            });
            button.tabIndex = buttons.length ? -1 : 0;
            button.addEventListener('click', () => onSelect(component));
            describeWithTooltip(button, resultDescription(result, unit, relative));
            buttons.push(button);
            cell.append(button);
            row.append(cell);
        }
        body.append(row);
    }

    buttons.forEach((button) => button.addEventListener('keydown', (event) =>
        handleHeatmapKeys(event, buttons)));
    table.append(caption, head, body);
    const legend = element('div', {
        className: 'capacity-heatmap-legend',
        attributes: { 'aria-hidden': 'true' },
    });
    legend.append(element('span', { text: 'Lower' }), element('i'), element('span', { text: 'Best observed' }));
    root.replaceChildren(table, legend);
    updateHeatmapSelection(root, selectedComponent);
}

function renderCapacityBars(root, results, unit, compact = false, detailed = true) {
    const sorted = [...results].sort((a, b) =>
        (capacityValue(b, unit) ?? -1) - (capacityValue(a, unit) ?? -1));
    const max = Math.max(0, ...sorted.map((result) => capacityValue(result, unit) ?? 0));
    const list = element('ol', {
        className: `capacity-bars${compact ? ' capacity-bars-compact' : ''}`,
        attributes: { 'aria-label': `Results shown as ${unitLabel(unit)}` },
    });

    for (const result of sorted) {
        const value = capacityValue(result, unit);
        const row = element('li', { className: 'capacity-bar-row' });
        const name = element('span', { className: 'capacity-bar-name', text: label(result.implementation) });
        const track = element('span', { className: 'capacity-bar-track', attributes: { 'aria-hidden': 'true' } });
        const bar = element('span', { className: 'capacity-bar-fill' });
        bar.style.width = `${value === null || max === 0 ? 0 : value / max * 100}%`;
        bar.style.backgroundColor = IMPLEMENTATION_COLORS[result.implementation];
        track.append(bar);
        const formatted = value === null ? 'N/A' : `${formatCapacity(result, unit)}${result.status === 'capped' ? ' →' : ''}`;
        const amount = element('strong', { className: 'capacity-bar-value', text: formatted });
        row.append(name, track, amount);
        row.tabIndex = 0;
        row.setAttribute('aria-label', resultDescription(result, unit, null, detailed));
        describeWithTooltip(row, resultDescription(result, unit, null, detailed));
        list.append(row);
    }
    root.replaceChildren(list);
}

function renderPhaseBars(root, results) {
    const totals = results.map((result) => result.passing
        ? PHASES.reduce((total, [, key]) => total + result.passing.phases[key], 0)
        : null);
    const max = Math.max(1000, ...totals.filter((total) => total !== null));
    const legend = element('ul', { className: 'capacity-phase-legend', attributes: { 'aria-label': 'Benchmark phases' } });
    for (const [name, , color] of PHASES) {
        const item = element('li', { text: name });
        item.style.setProperty('--phase-color', color);
        legend.append(item);
    }
    const list = element('ol', { className: 'capacity-phases' });
    results.forEach((result, index) => {
        const row = element('li', { className: 'capacity-phase-row' });
        row.append(element('span', { className: 'capacity-phase-name', text: label(result.implementation) }));
        const scale = element('span', { className: 'capacity-phase-scale', attributes: { 'aria-hidden': 'true' } });
        const total = element('span', { className: 'capacity-phase-total' });
        if (result.passing) {
            total.style.width = `${totals[index] / max * 100}%`;
            for (const [, key, color] of PHASES) {
                const segment = element('i', { className: 'capacity-phase-segment' });
                segment.style.flexGrow = result.passing.phases[key];
                segment.style.backgroundColor = color;
                total.append(segment);
            }
        }
        scale.append(total);
        row.append(scale, element('strong', {
            className: 'capacity-phase-value',
            text: result.passing ? `${NUMBER.format(totals[index])} ms` : 'N/A',
        }));
        const details = result.passing && PHASES.map(([name, key]) =>
            `${name}: ${NUMBER.format(result.passing.phases[key])} ms`).join('. ');
        const description = result.passing
            ? `${label(result.implementation)}, ${NUMBER.format(result.passing.count)} components. ${details}.`
            : `${label(result.implementation)}. No comparable result is available.`;
        row.tabIndex = 0;
        row.setAttribute('aria-label', description);
        describeWithTooltip(row, description);
        list.append(row);
    });
    root.replaceChildren(legend, list);
}

function renderSummary(root, model) {
    const values = [
        [model.components.length, 'components'],
        [model.implementations.length, 'libraries'],
        [model.results.length, 'comparisons'],
        [model.metadata.config.validationSamples, 'runs per result'],
    ];
    root.replaceChildren(...values.map(([value, text]) => {
        const item = element('span');
        item.append(element('strong', { text: value }), ` ${text}`);
        return item;
    }));
}

function mountDashboard(dashboard, model) {
    const select = dashboard.querySelector('#capacity-component');
    const map = dashboard.querySelector('#capacity-map');
    const race = dashboard.querySelector('#capacity-race');
    const cost = dashboard.querySelector('#capacity-cost');
    let selectedComponent = model.components[0];
    let unit = 'fixtures';

    select.replaceChildren(...model.components.map((component) =>
        element('option', { text: label(component), attributes: { value: component } })));
    renderSummary(dashboard.querySelector('#capacity-summary'), model);

    function selectComponent(component, scroll = false) {
        selectedComponent = component;
        select.value = component;
        updateHeatmapSelection(map, component);
        const componentResults = model.forComponent(component);
        renderCapacityBars(race, componentResults, unit);
        renderPhaseBars(cost, componentResults);
        dashboard.querySelector('#capacity-race-component').textContent = label(component);
        if (scroll) dashboard.querySelector('#capacity-race-heading')
            .scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function renderAll() {
        renderHeatmap(map, model, unit, selectedComponent, (component) =>
            selectComponent(component, true));
        selectComponent(selectedComponent);
    }

    select.addEventListener('change', () => selectComponent(select.value));
    dashboard.querySelectorAll('input[name="capacity-unit"]').forEach((input) => {
        input.addEventListener('change', () => {
            unit = input.value;
            renderAll();
        });
    });
    renderAll();
}

function mountEmbed(embed, model) {
    const component = embed.dataset.capacityComponent;
    const results = model.forComponent(component);
    const chart = embed.querySelector('[data-capacity-chart]');
    if (!results.length) {
        chart.replaceChildren(element('p', {
            className: 'capacity-unavailable',
            text: `${label(component)} has not been benchmarked yet.`,
        }));
        return;
    }
    renderCapacityBars(chart, results, 'fixtures', true, false);
}

async function init() {
    const dashboard = document.querySelector('#capacity-dashboard');
    const embeds = [...document.querySelectorAll('[data-capacity-embed]')];
    if (!dashboard && !embeds.length) return;
    getTooltip();
    window.addEventListener('scroll', hideTooltip, true);

    try {
        const model = await loadCapacityReport();
        if (dashboard) mountDashboard(dashboard, model);
        embeds.forEach((embed) => mountEmbed(embed, model));
    } catch (error) {
        const message = `The benchmark results could not be loaded: ${error.message}`;
        if (dashboard) {
            const errorElement = dashboard.querySelector('#capacity-error');
            errorElement.hidden = false;
            errorElement.textContent = message;
        }
        embeds.forEach((embed) => {
            embed.querySelector('[data-capacity-chart]').textContent = message;
        });
        console.error(error);
    }
}

init();
