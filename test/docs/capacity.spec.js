import {
    capacityValue,
    createCapacityModel,
    formatCapacity,
    label,
} from '../../docs/_scripts/capacity-model.js';

const passing = {
    count: 100,
    median: 940,
    p95: 980,
    counts: { fixtureRoots: 100, customElements: 100, domElements: 350 },
    phases: { constructMs: 100, connectMs: 200, settleMs: 300, layoutAndFramesMs: 340 },
};

function report(results) {
    return {
        metadata: { config: { validationSamples: 10 } },
        results,
    };
}

describe('capacity model', () => {
    it('indexes targets and normalizes within each component', () => {
        const lattice = { component: 'button', implementation: 'lattice', status: 'bounded', passing };
        const other = {
            component: 'button', implementation: 'shoelace', status: 'bounded',
            passing: { ...passing, count: 50 },
        };
        const model = createCapacityModel(report([lattice, other]));

        expect(model.components).toEqual(['button']);
        expect(model.implementations).toEqual(['lattice', 'shoelace']);
        expect(model.result('button', 'lattice')).toBe(lattice);
        expect(model.relative(other)).toBe(50);
    });

    it('orders implementations for the comparison table', () => {
        const implementations = ['lion', 'ui5', 'spectrum', 'web-awesome', 'shoelace', 'lattice'];
        const results = implementations.map((implementation) => ({
            component: 'button', implementation, status: 'bounded', passing,
        }));

        expect(createCapacityModel(report(results)).implementations).toEqual([
            'lattice', 'shoelace', 'web-awesome', 'spectrum', 'ui5', 'lion',
        ]);
    });

    it('formats capped and unsupported values distinctly', () => {
        const capped = { component: 'divider', implementation: 'lattice', status: 'capped', passing };
        const unsupported = { component: 'menu', implementation: 'ui5', status: 'unsupported', passing: null };

        expect(capacityValue(capped)).toBe(100);
        expect(formatCapacity(capped)).toBe('100+');
        expect(formatCapacity(unsupported)).toBe('Unsupported');
        expect(label('button-group')).toBe('Button Group');
    });

    it('folds provisioned fixtures into a variant of their library', () => {
        const nested = { component: 'nested-menu', implementation: 'lattice', status: 'bounded', passing };
        const provisioned = {
            component: 'nested-menu-provisioned', implementation: 'lattice', status: 'bounded', passing,
        };
        const other = { component: 'nested-menu', implementation: 'shoelace', status: 'bounded', passing };
        const model = createCapacityModel(report([provisioned, nested, other]));

        expect(model.components).toEqual(['nested-menu']);
        expect(model.implementations).toEqual(['lattice', 'lattice-provisioned', 'shoelace']);
        expect(model.columns).toEqual(['lattice', 'shoelace']);
        expect(model.variants('lattice')).toEqual(['lattice-provisioned']);
        expect(model.result('nested-menu', 'lattice-provisioned').passing).toBe(passing);
        expect(model.forComponent('nested-menu').length).toBe(3);
    });

    it('keeps components only one library implements out of the comparison', () => {
        const button = { component: 'button', implementation: 'lattice', status: 'bounded', passing };
        const other = { component: 'button', implementation: 'shoelace', status: 'bounded', passing };
        const router = { component: 'router', implementation: 'lattice', status: 'bounded', passing };
        const provisioned = {
            component: 'router-provisioned', implementation: 'lattice', status: 'bounded', passing,
        };
        const model = createCapacityModel(report([button, other, router, provisioned]));

        expect(model.components).toEqual(['button']);
        expect(model.results).toEqual([button, other]);
        expect(model.isCompared('router')).toBe(false);
        expect(model.forComponent('router').length).toBe(2);
        expect(model.result('router', 'lattice')).toBe(router);
    });

    it('rejects data that is not a compact capacity report', () => {
        expect(() => createCapacityModel({ results: [] })).toThrowError('Unrecognized capacity report');
    });
});
