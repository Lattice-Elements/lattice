import { readFile } from 'node:fs/promises';
import {
    capacityValue,
    createCapacityModel
} from '../../docs/_scripts/capacity-model.js';
import { loadComponentDocs } from '../docs/components.js';

const CAPACITY_SNAPSHOT = 'docs/_data/capacity-results.json';
const LATTICE = 'lattice';

function isLattice(result) {
    return result.implementation.startsWith(LATTICE);
}

function bestCompetitorCapacity(model, component) {
    let best = 0;
    for (const result of model.forComponent(component)) {
        if (isLattice(result)) continue;
        best = Math.max(best, capacityValue(result) ?? 0);
    }
    return best;
}

function latticeLeadsOrTies(model, component) {
    const lattice = capacityValue(model.result(component, LATTICE)) ?? 0;
    return lattice >= bestCompetitorCapacity(model, component);
}

export async function loadCountFacts() {
    const [docs, snapshot] = await Promise.all([
        loadComponentDocs(),
        readFile(CAPACITY_SNAPSHOT, 'utf8')
    ]);
    const model = createCapacityModel(JSON.parse(snapshot));
    return {
        components: docs.length,
        benchmarkedComponents: model.components.length,
        leadingComponents: model.components
            .filter(component => latticeLeadsOrTies(model, component)).length
    };
}
