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

export async function findCapacity({
    measure,
    thresholdMs = 1000,
    initialCount = 50,
    initialPassingCount,
    initialFailingCount,
    maxCount = 50000,
    searchSamples = 3,
    validationSamples = 20,
    tolerance = 0.01
}) {
    const measurements = new Map();

    async function ensureSamples(count, sampleCount) {
        const samples = measurements.get(count) ?? [];
        measurements.set(count, samples);
        while (samples.length < sampleCount) {
            const result = await measure(count);
            if (!result || !Number.isFinite(result.totalMs) || result.totalMs < 0) {
                throw new Error(`Invalid capacity measurement for count ${count}`);
            }
            samples.push(result);
        }
        return summarize(count, samples);
    }

    function summarize(count, samples) {
        const total = samples.map(sample => sample.totalMs);
        const phaseNames = ['constructMs', 'connectMs', 'settleMs', 'layoutAndFramesMs'];
        return {
            count,
            samples: samples.length,
            median: median(total),
            p95: percentile(total, 0.95),
            min: Math.min(...total),
            max: Math.max(...total),
            phases: Object.fromEntries(phaseNames.map(name => [
                name,
                median(samples.map(sample => sample.phases[name]))
            ])),
            counts: samples.at(-1).counts,
            rawSamples: samples
        };
    }

    const passes = summary => summary.median <= thresholdMs;
    const allowedWidth = low => Math.max(1, Math.ceil(Math.max(low, 1) * tolerance));

    function summaries() {
        return [...measurements.entries()]
            .map(([count, samples]) => summarize(count, samples))
            .sort((a, b) => a.count - b.count);
    }

    function projectedCount(summary, direction) {
        const observed = summaries();
        const baselinePoints = observed.filter(entry => entry.count * 4 <= summary.count);
        const baseline = baselinePoints.length
            ? Math.min(...baselinePoints.map(entry => entry.median))
            : 0;
        const variableTime = summary.median - baseline;
        let projected = direction === 'down'
            ? summary.count * thresholdMs / summary.median
            : variableTime > Math.max(1, thresholdMs * 0.03)
            ? summary.count * (thresholdMs - baseline) / variableTime
            : summary.count * 4;
        if (!Number.isFinite(projected) || projected <= 0) projected = summary.count * 2;
        if (direction === 'up') {
            const minimum = summary.count + allowedWidth(summary.count);
            return Math.min(maxCount, Math.max(minimum,
                Math.min(Math.round(projected), summary.count * 4)));
        }
        return Math.max(1, Math.min(summary.count - 1,
            Math.max(Math.round(projected), Math.floor(summary.count / 4))));
    }

    function interpolatedCount(low, high) {
        const range = high.count - low.count;
        const timingRange = high.median - low.median;
        const fraction = timingRange > 0
            ? (thresholdMs - low.median) / timingRange
            : 0.5;
        const bounded = Math.max(0.2, Math.min(0.8, fraction));
        return Math.max(low.count + 1,
            Math.min(high.count - 1, Math.round(low.count + range * bounded)));
    }

    async function refine(low, high) {
        let lowSummary = low === 0
            ? { count: 0, median: 0 }
            : await ensureSamples(low, searchSamples);
        let highSummary = await ensureSamples(high, searchSamples);
        while (high - low > allowedWidth(low)) {
            const count = interpolatedCount(lowSummary, highSummary);
            const summary = await ensureSamples(count, searchSamples);
            if (passes(summary)) {
                low = count;
                lowSummary = summary;
            } else {
                high = count;
                highSummary = summary;
            }
        }
        return { low, high };
    }

    function nearestObservedBracket() {
        const observed = summaries();
        let nearest;
        for (const low of observed.filter(passes)) {
            for (const high of observed) {
                if (high.count <= low.count || passes(high)) continue;
                if (!nearest || high.count - low.count < nearest.high - nearest.low) {
                    nearest = { low: low.count, high: high.count };
                }
            }
        }
        return nearest;
    }

    async function locate(start) {
        let low;
        let high;
        let count = Math.max(1, Math.min(maxCount, Math.round(start)));
        let summary = await ensureSamples(count, searchSamples);

        if (passes(summary)) {
            low = count;
            while (low < maxCount) {
                count = projectedCount(summary, 'up');
                summary = await ensureSamples(count, searchSamples);
                if (!passes(summary)) {
                    high = count;
                    break;
                }
                low = count;
            }
            if (low === maxCount && high === undefined) return { low, high: null };
        } else {
            high = count;
            while (high > 1) {
                count = projectedCount(summary, 'down');
                summary = await ensureSamples(count, searchSamples);
                if (passes(summary)) {
                    low = count;
                    break;
                }
                high = count;
            }
            if (low === undefined) low = 0;
        }

        return refine(low, high);
    }

    let bracket;
    const savedLow = Number.isSafeInteger(initialPassingCount)
        ? Math.max(0, Math.min(maxCount, initialPassingCount))
        : undefined;
    const savedHigh = Number.isSafeInteger(initialFailingCount)
        ? Math.max(1, Math.min(maxCount, initialFailingCount))
        : undefined;
    const historyUsed = (savedLow !== undefined && savedHigh !== undefined && savedLow < savedHigh)
        || savedLow > 0;
    if (savedLow !== undefined && savedHigh !== undefined && savedLow < savedHigh) {
        const lowStillPasses = savedLow === 0 || passes(await ensureSamples(savedLow, searchSamples));
        const highStillFails = !passes(await ensureSamples(savedHigh, searchSamples));
        bracket = lowStillPasses && highStillFails
            ? { low: savedLow, high: savedHigh }
            : await locate(lowStillPasses ? savedHigh : savedLow || 1);
        if (bracket.high !== null) bracket = await refine(bracket.low, bracket.high);
    } else {
        bracket = await locate(savedLow > 0 ? savedLow : initialCount);
    }
    for (let attempt = 0; attempt < 10; attempt++) {
        const passing = bracket.low > 0
            ? await ensureSamples(bracket.low, validationSamples)
            : null;
        const failing = bracket.high !== null
            ? await ensureSamples(bracket.high, validationSamples)
            : null;
        if ((!passing || passes(passing)) && (!failing || !passes(failing))) break;
        const observed = nearestObservedBracket();
        bracket = observed
            ? await refine(observed.low, observed.high)
            : await locate(passing && !passes(passing) ? bracket.low : bracket.high);
        if (attempt === 9) throw new Error('Capacity boundary did not stabilize');
    }

    const curve = summaries();
    const passing = bracket.low > 0 ? curve.find(entry => entry.count === bracket.low) : null;
    const failing = bracket.high !== null ? curve.find(entry => entry.count === bracket.high) : null;
    return {
        status: bracket.high === null ? 'capped' : bracket.low === 0 ? 'zero' : 'bounded',
        thresholdMs,
        startingCount: savedLow > 0 ? savedLow : Math.max(1, Math.min(maxCount, Math.round(initialCount))),
        historyUsed,
        passingCountLowerBound: bracket.low,
        failingCountUpperBound: bracket.high,
        passing,
        failing,
        curve
    };
}
