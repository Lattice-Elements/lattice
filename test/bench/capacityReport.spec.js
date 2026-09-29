import {
    compactCapacityResult,
    createCapacitySummary,
} from '../../bench/support/capacity-report.js';

describe('compactCapacityResult', () => {
    it('keeps endpoint statistics but omits curves and raw samples', () => {
        const result = compactCapacityResult({
            id: 'components/button/lattice',
            component: 'button',
            implementation: 'lattice',
            status: 'bounded',
            thresholdMs: 1000,
            passingCountLowerBound: 100,
            failingCountUpperBound: 110,
            historyUsed: true,
            passing: { count: 100, median: 990, p95: 1010, rawSamples: [{ totalMs: 990 }] },
            failing: { count: 110, median: 1050, p95: 1080, rawSamples: [{ totalMs: 1050 }] },
            curve: [{ count: 50 }]
        });

        expect(result.passing.rawSamples).toBeUndefined();
        expect(result.failing.rawSamples).toBeUndefined();
        expect(result.curve).toBeUndefined();
        expect(result.passing.median).toBe(990);
        expect(result.passingCountLowerBound).toBe(100);
    });
});

describe('createCapacitySummary', () => {
    it('compacts all individual reports and uses metadata from the latest result', () => {
        const entries = [
            {
                resultFile: 'benchmark-results/capacity/button/lattice.json',
                report: {
                    metadata: {
                        completedAt: '2026-01-01T00:00:00.000Z',
                        config: { validationSamples: 5 },
                        target: { id: 'components/button/lattice' }
                    },
                    result: {
                        id: 'components/button/lattice', component: 'button', implementation: 'lattice',
                        status: 'bounded', passing: { count: 100, rawSamples: [1] }
                    }
                }
            },
            {
                resultFile: 'benchmark-results/capacity/button/ui5.json',
                report: {
                    metadata: {
                        completedAt: '2026-01-02T00:00:00.000Z',
                        config: { validationSamples: 10 },
                        target: { id: 'components/button/ui5' }
                    },
                    result: {
                        id: 'components/button/ui5', component: 'button', implementation: 'ui5',
                        status: 'unsupported', reason: 'Not supported'
                    }
                }
            }
        ];

        const summary = createCapacitySummary(entries);

        expect(summary.metadata.config.validationSamples).toBe(10);
        expect(summary.metadata.target).toBeUndefined();
        expect(summary.results.map(result => result.id)).toEqual([
            'components/button/lattice',
            'components/button/ui5'
        ]);
        expect(summary.results[0].passing.rawSamples).toBeUndefined();
        expect(summary.results[0].resultFile).toBe(entries[0].resultFile);
    });
});
