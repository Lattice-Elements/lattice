import { readFile } from 'node:fs/promises';
import {
    capacityValue,
    createCapacityModel,
    NUMBER
} from '../../docs/_scripts/capacity-model.js';
import { loadComponentDocs } from '../docs/components.js';

const CAPACITY_SNAPSHOT = 'docs/_data/capacity-results.json';
const LATTICE = 'lattice';
const LATTICE_PROVISIONED = 'lattice-provisioned';
const BASELINE = 'shoelace';
const COMPOSITE_MENUS = ['menu-item', 'menu', 'dropdown', 'nested-menu'];
const PROVISIONED_MENU = 'nested-menu';
const LIBRARY_NAMES = {
    shoelace: 'Shoelace',
    'web-awesome': 'Web Awesome',
    spectrum: 'Spectrum',
    ui5: 'UI5',
    lion: 'Lion'
};

function isLattice(result) {
    return result.implementation.startsWith(LATTICE);
}

function bestCompetitor(model, component) {
    let best = null;
    for (const result of model.forComponent(component)) {
        if (isLattice(result)) continue;
        if (capacityValue(result) <= (capacityValue(best) ?? 0)) continue;
        best = result;
    }
    return best;
}

function latticeCapacity(model, component, implementation = LATTICE) {
    return capacityValue(model.result(component, implementation)) ?? 0;
}

function baselineRatio(model, component, implementation = LATTICE) {
    const baseline = capacityValue(model.result(component, BASELINE));
    if (!baseline) return null;
    return latticeCapacity(model, component, implementation) / baseline;
}

function median(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    if (sorted.length % 2) return sorted[middle];
    return (sorted[middle - 1] + sorted[middle]) / 2;
}

function baselineRatios(model, components) {
    const ratios = [];
    for (const component of components) {
        const ratio = baselineRatio(model, component);
        if (ratio !== null) ratios.push(ratio);
    }
    return ratios;
}

function trailingRow(model, component) {
    const lattice = latticeCapacity(model, component);
    const best = bestCompetitor(model, component);
    const bestCapacity = capacityValue(best) ?? 0;
    if (lattice >= bestCapacity) return null;
    return {
        lattice: NUMBER.format(lattice),
        library: LIBRARY_NAMES[best.implementation] ?? best.implementation,
        best: NUMBER.format(bestCapacity),
        ratio: (bestCapacity / lattice).toFixed(1)
    };
}

function trailingRows(model) {
    const rows = {};
    for (const component of model.components) {
        const row = trailingRow(model, component);
        if (row) rows[component] = row;
    }
    return rows;
}

function capacityFacts(model) {
    const composite = baselineRatios(model, COMPOSITE_MENUS);
    const trailing = trailingRows(model);
    return {
        benchmarkedComponents: model.components.length,
        leadingComponents: model.components.length - Object.keys(trailing).length,
        medianBaselineRatio: Math.round(median(baselineRatios(model, model.components))),
        compositeMinRatio: Math.floor(Math.min(...composite)),
        compositeMaxRatio: Math.floor(Math.max(...composite)),
        provisionedMenuRatio: Math.floor(
            baselineRatio(model, PROVISIONED_MENU, LATTICE_PROVISIONED)
        ),
        trailing
    };
}

export async function loadCountFacts() {
    const [docs, snapshot] = await Promise.all([
        loadComponentDocs(),
        readFile(CAPACITY_SNAPSHOT, 'utf8')
    ]);
    return {
        components: docs.length,
        ...capacityFacts(createCapacityModel(JSON.parse(snapshot)))
    };
}
