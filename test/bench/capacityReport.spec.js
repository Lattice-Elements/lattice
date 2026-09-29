import { compactCapacityResult } from '../../bench/support/capacity-report.js';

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
