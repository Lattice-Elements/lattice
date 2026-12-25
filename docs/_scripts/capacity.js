import { renderCapacityBars } from './capacity-bars.js';
import { element } from './capacity-dom.js';
import { renderDotPlot, updateDotPlotSelection } from './capacity-dotplot.js';
import { renderHeatmap, updateHeatmapSelection } from './capacity-heatmap.js';
import { createCapacityModel, label } from './capacity-model.js';
import { renderPhaseBars } from './capacity-phases.js';
import { getTooltip, hideTooltip } from './capacity-tooltip.js';

const REPORT_URL = './assets/capacity-results.json';
const OVERVIEWS = {
    dots: { render: renderDotPlot, select: updateDotPlotSelection },
    heatmap: { render: renderHeatmap, select: updateHeatmapSelection },
};
let reportPromise;

function loadCapacityReport() {
    reportPromise ??= fetch(REPORT_URL).then(async (response) => {
        if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
        return createCapacityModel(await response.json());
    });
    return reportPromise;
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
    let overview = OVERVIEWS.dots;

    select.replaceChildren(...model.components.map((component) =>
        element('option', { text: label(component), attributes: { value: component } })));
    renderSummary(dashboard.querySelector('#capacity-summary'), model);

    function selectComponent(component, scroll = false) {
        selectedComponent = component;
        select.value = component;
        overview.select(map, component);
        const componentResults = model.forComponent(component);
        renderCapacityBars(race, componentResults, unit);
        renderPhaseBars(cost, componentResults);
        const heading = dashboard.querySelector('#capacity-race-component');
        heading.textContent = label(component);
        if (scroll) {
            dashboard.querySelector('#capacity-race-heading')
                .scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function renderAll() {
        overview.render(map, model, unit, selectedComponent, (component) =>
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
    dashboard.querySelectorAll('input[name="capacity-view"]').forEach((input) => {
        input.addEventListener('change', () => {
            overview = OVERVIEWS[input.value];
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
    renderCapacityBars(chart, results, 'fixtures', { compact: true, detailed: false });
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
