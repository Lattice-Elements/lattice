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
            passing: { ...passing, count: 50, counts: { ...passing.counts, domElements: 700 } },
        };
        const model = createCapacityModel(report([lattice, other]));

        expect(model.components).toEqual(['button']);
        expect(model.implementations).toEqual(['lattice', 'shoelace']);
        expect(model.result('button', 'lattice')).toBe(lattice);
        expect(model.relative(other)).toBe(50);
        expect(model.relative(lattice, 'dom')).toBe(50);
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

    it('formats capped, unsupported, and DOM-element values distinctly', () => {
        const capped = { component: 'divider', implementation: 'lattice', status: 'capped', passing };
        const unsupported = { component: 'menu', implementation: 'ui5', status: 'unsupported', passing: null };

        expect(capacityValue(capped, 'dom')).toBe(350);
        expect(formatCapacity(capped)).toBe('≥100');
        expect(formatCapacity(unsupported)).toBe('Unsupported');
        expect(label('button-group')).toBe('Button Group');
    });

    it('rejects data that is not a compact capacity report', () => {
        expect(() => createCapacityModel({ results: [] })).toThrowError('Unrecognized capacity report');
    });
});
