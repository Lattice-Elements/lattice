const PHASE_NAMES = ['constructMs', 'connectMs', 'settleMs', 'layoutAndFramesMs'];

export function median(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2
        ? sorted[middle]
        : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function percentile(values, percentileValue) {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.ceil(sorted.length * percentileValue) - 1];
}

export function summarizeSamples(count, samples) {
    const total = samples.map(sample => sample.totalMs);
    return {
        count,
        samples: samples.length,
        median: median(total),
        p95: percentile(total, 0.95),
        min: Math.min(...total),
        max: Math.max(...total),
        phases: Object.fromEntries(PHASE_NAMES.map(name => [
            name,
            median(samples.map(sample => sample.phases[name]))
        ])),
        counts: samples.at(-1).counts,
        rawSamples: samples
    };
}

export function isValidMeasurement(result) {
    return Boolean(result) && Number.isFinite(result.totalMs) && result.totalMs >= 0;
}
