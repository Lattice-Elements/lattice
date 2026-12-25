import { findCapacity } from '../../bench/support/capacity-search.js';

function measurement(count, multiplier = 1) {
    return {
        totalMs: count * multiplier,
        phases: {
            constructMs: count * multiplier,
            connectMs: 0,
            settleMs: 0,
            layoutAndFramesMs: 0
        },
        counts: { fixtureRoots: count, customElements: count, domElements: count }
    };
}

describe('findCapacity', () => {
    it('brackets and validates the median threshold', async () => {
        const result = await findCapacity({
            measure: async count => measurement(count),
            thresholdMs: 100,
            initialCount: 20,
            maxCount: 200,
            searchSamples: 2,
            validationSamples: 5,
            tolerance: 0.01
        });

        expect(result.status).toBe('bounded');
        expect(result.passingCountLowerBound).toBe(100);
        expect(result.failingCountUpperBound).toBe(101);
        expect(result.passing.samples).toBe(3);
        expect(result.failing.samples).toBe(3);
        expect(result.passing.p95).toBe(100);
    });

    it('keeps sampling a count until its median side is settled', async () => {
        const timings = new Map([[100, [90, 110, 95, 120, 98]], [101, [130, 140, 150]]]);
        const measuredCounts = [];
        const result = await findCapacity({
            measure: async count => {
                measuredCounts.push(count);
                return measurement(1, timings.get(count)?.shift() ?? count);
            },
            thresholdMs: 100,
            initialPassingCount: 100,
            initialFailingCount: 101,
            maxCount: 200,
            searchSamples: 1,
            validationSamples: 5,
            tolerance: 0.01
        });

        expect(result.passingCountLowerBound).toBe(100);
        expect(result.passing.samples).toBe(5);
        expect(result.failing.samples).toBe(3);
        expect(measuredCounts.filter(count => count === 101).length).toBe(3);
    });

    it('reuses and revalidates a previous bracket', async () => {
        const measuredCounts = [];
        const result = await findCapacity({
            measure: async count => {
                measuredCounts.push(count);
                return measurement(count);
            },
            thresholdMs: 100,
            initialCount: 5,
            initialPassingCount: 96,
            initialFailingCount: 104,
            maxCount: 200,
            searchSamples: 1,
            validationSamples: 2,
            tolerance: 0.01
        });

        expect(result.passingCountLowerBound).toBe(100);
        expect(result.failingCountUpperBound).toBe(101);
        expect(result.historyUsed).toBeTrue();
        expect(measuredCounts).not.toContain(5);
        expect(measuredCounts).toContain(96);
        expect(measuredCounts).toContain(104);
    });

    it('moves away from a stale previous bracket', async () => {
        const result = await findCapacity({
            measure: async count => measurement(count, 2),
            thresholdMs: 100,
            initialPassingCount: 90,
            initialFailingCount: 100,
            maxCount: 200,
            searchSamples: 1,
            validationSamples: 2,
            tolerance: 0.01
        });

        expect(result.passingCountLowerBound).toBe(50);
        expect(result.failingCountUpperBound).toBe(51);
    });

    it('does not infer fixed overhead from nearby historical bounds', async () => {
        const measuredCounts = [];
        const result = await findCapacity({
            measure: async count => {
                measuredCounts.push(count);
                return measurement(count);
            },
            thresholdMs: 1000,
            initialPassingCount: 800,
            initialFailingCount: 900,
            maxCount: 50000,
            searchSamples: 1,
            validationSamples: 2,
            tolerance: 0.01
        });

        expect(result.passingCountLowerBound).toBe(1000);
        expect(result.failingCountUpperBound).toBeGreaterThan(1000);
        expect(Math.max(...measuredCounts)).toBeLessThan(1100);
    });

    it('reports a lower bound when the maximum count passes', async () => {
        const result = await findCapacity({
            measure: async count => measurement(count),
            thresholdMs: 1000,
            initialCount: 10,
            maxCount: 40,
            searchSamples: 1,
            validationSamples: 2
        });

        expect(result.status).toBe('capped');
        expect(result.passingCountLowerBound).toBe(40);
        expect(result.failingCountUpperBound).toBeNull();
    });

    it('labels a tolerance-width result as bounds rather than an exact cutoff', async () => {
        const result = await findCapacity({
            measure: async count => measurement(count),
            thresholdMs: 10003,
            initialCount: 10000,
            maxCount: 20000,
            searchSamples: 1,
            validationSamples: 2,
            tolerance: 0.01
        });

        expect(result.passingCountLowerBound).toBeLessThanOrEqual(10003);
        expect(result.failingCountUpperBound).toBeGreaterThan(10003);
        expect(result.failingCountUpperBound - result.passingCountLowerBound).toBeGreaterThan(1);
    });

    it('projects from observed timing instead of walking powers of two to the threshold', async () => {
        const measuredCounts = [];
        const result = await findCapacity({
            measure: async count => {
                measuredCounts.push(count);
                return measurement(30 + count * 0.04);
            },
            thresholdMs: 1000,
            initialCount: 50,
            maxCount: 50000,
            searchSamples: 1,
            validationSamples: 2,
            tolerance: 0.01
        });

        expect(result.status).toBe('bounded');
        expect(result.passingCountLowerBound).toBeLessThanOrEqual(24250);
        expect(result.failingCountUpperBound).toBeGreaterThan(24250);
        expect(new Set(measuredCounts).size).toBeLessThan(10);
        expect(measuredCounts.some(count => count > 12800)).toBeTrue();
    });

    it('reports zero capacity without trying to measure count zero', async () => {
        const measuredCounts = [];
        const result = await findCapacity({
            measure: async count => {
                measuredCounts.push(count);
                return measurement(200);
            },
            thresholdMs: 100,
            initialCount: 10,
            maxCount: 100,
            searchSamples: 1,
            validationSamples: 2
        });

        expect(result.status).toBe('zero');
        expect(result.passingCountLowerBound).toBe(0);
        expect(result.failingCountUpperBound).toBe(1);
        expect(measuredCounts).not.toContain(0);
    });
});
