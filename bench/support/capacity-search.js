import { isValidMeasurement, summarizeSamples } from './capacity-statistics.js';

export { median, percentile } from './capacity-statistics.js';

const STABILIZE_ATTEMPTS = 10;
const GROWTH_FACTOR = 4;
const FALLBACK_GROWTH_FACTOR = 2;
const SIGNIFICANT_TIMING_FRACTION = 0.03;
const MIN_INTERPOLATION = 0.2;
const MAX_INTERPOLATION = 0.8;
const ZERO_POINT = { count: 0, median: 0 };

function clamp(value, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, value));
}

function savedCount(value, minimum, maximum) {
    return Number.isSafeInteger(value) ? clamp(value, minimum, maximum) : undefined;
}

function validProjection(projected, count) {
    return Number.isFinite(projected) && projected > 0
        ? projected
        : count * FALLBACK_GROWTH_FACTOR;
}

function capacityStatus(bracket) {
    if (bracket.high === null) return 'capped';
    return bracket.low === 0 ? 'zero' : 'bounded';
}

function pointAt(curve, count) {
    return curve.find(entry => entry.count === count);
}

class CapacitySearch {
    measurements = new Map();

    constructor(config) {
        this.measure = config.measure;
        this.thresholdMs = config.thresholdMs;
        this.initialCount = config.initialCount;
        this.maxCount = config.maxCount;
        this.searchSamples = config.searchSamples;
        this.validationSamples = config.validationSamples;
        this.tolerance = config.tolerance;
        this.savedLow = savedCount(config.initialPassingCount, 0, config.maxCount);
        this.savedHigh = savedCount(config.initialFailingCount, 1, config.maxCount);
    }

    get hasSavedBracket() {
        return this.savedLow !== undefined
            && this.savedHigh !== undefined
            && this.savedLow < this.savedHigh;
    }

    get historyUsed() {
        return this.hasSavedBracket || this.savedLow > 0;
    }

    get startingCount() {
        if (this.savedLow > 0) return this.savedLow;
        return clamp(Math.round(this.initialCount), 1, this.maxCount);
    }

    async run() {
        const bracket = await this.stabilize(await this.initialBracket());
        return this.result(bracket);
    }

    async sample(count, sampleCount = this.searchSamples) {
        const samples = this.measurements.get(count) ?? [];
        this.measurements.set(count, samples);
        while (samples.length < sampleCount && !this.isSettled(samples, sampleCount))
            samples.push(await this.measureOnce(count));
        return summarizeSamples(count, samples);
    }

    isSettled(samples, sampleCount) {
        const majority = Math.floor(sampleCount / 2) + 1;
        const passing = samples.filter(sample => sample.totalMs <= this.thresholdMs).length;
        return passing >= majority || samples.length - passing >= majority;
    }

    async measureOnce(count) {
        const result = await this.measure(count);
        if (!isValidMeasurement(result))
            throw new Error(`Invalid capacity measurement for count ${count}`);
        return result;
    }

    searchPoint(count) {
        return count === 0 ? ZERO_POINT : this.sample(count);
    }

    passes(summary) {
        return summary.median <= this.thresholdMs;
    }

    allowedWidth(low) {
        return Math.max(1, Math.ceil(Math.max(low, 1) * this.tolerance));
    }

    summaries() {
        return [...this.measurements.entries()]
            .map(([count, samples]) => summarizeSamples(count, samples))
            .sort((a, b) => a.count - b.count);
    }

    baselineFor(summary) {
        const points = this.summaries()
            .filter(entry => entry.count * GROWTH_FACTOR <= summary.count);
        return points.length ? Math.min(...points.map(entry => entry.median)) : 0;
    }

    upwardEstimate(summary) {
        const baseline = this.baselineFor(summary);
        const variableTime = summary.median - baseline;
        const significant = variableTime > Math.max(1, this.thresholdMs * SIGNIFICANT_TIMING_FRACTION);
        if (!significant) return summary.count * GROWTH_FACTOR;
        return summary.count * (this.thresholdMs - baseline) / variableTime;
    }

    projectUp(summary) {
        const projected = validProjection(this.upwardEstimate(summary), summary.count);
        const minimum = summary.count + this.allowedWidth(summary.count);
        const growth = Math.min(Math.round(projected), summary.count * GROWTH_FACTOR);
        return Math.min(this.maxCount, Math.max(minimum, growth));
    }

    projectDown(summary) {
        const estimate = summary.count * this.thresholdMs / summary.median;
        const projected = validProjection(estimate, summary.count);
        const shrink = Math.max(Math.round(projected), Math.floor(summary.count / GROWTH_FACTOR));
        return Math.max(1, Math.min(summary.count - 1, shrink));
    }

    interpolatedCount(low, high) {
        const range = high.count - low.count;
        const timingRange = high.median - low.median;
        const fraction = timingRange > 0
            ? (this.thresholdMs - low.median) / timingRange
            : 0.5;
        const bounded = clamp(fraction, MIN_INTERPOLATION, MAX_INTERPOLATION);
        return clamp(Math.round(low.count + range * bounded), low.count + 1, high.count - 1);
    }

    async refine(low, high) {
        let passing = await this.searchPoint(low);
        let failing = await this.sample(high);
        while (failing.count - passing.count > this.allowedWidth(passing.count)) {
            const summary = await this.sample(this.interpolatedCount(passing, failing));
            if (this.passes(summary)) {
                passing = summary;
                continue;
            }
            failing = summary;
        }
        return { low: passing.count, high: failing.count };
    }

    nearestObservedBracket() {
        const observed = this.summaries();
        let nearest;
        for (const low of observed.filter(summary => this.passes(summary))) {
            const high = observed.find(entry => entry.count > low.count && !this.passes(entry));
            if (!high) continue;
            if (!nearest || high.count - low.count < nearest.high - nearest.low)
                nearest = { low: low.count, high: high.count };
        }
        return nearest;
    }

    async locate(start) {
        const summary = await this.sample(clamp(Math.round(start), 1, this.maxCount));
        const bracket = this.passes(summary)
            ? await this.searchUp(summary)
            : await this.searchDown(summary);
        if (bracket.high === null) return bracket;
        return this.refine(bracket.low, bracket.high);
    }

    async searchUp(summary) {
        let passing = summary;
        while (passing.count < this.maxCount) {
            const next = await this.sample(this.projectUp(passing));
            if (!this.passes(next)) return { low: passing.count, high: next.count };
            passing = next;
        }
        return { low: passing.count, high: null };
    }

    async searchDown(summary) {
        let failing = summary;
        while (failing.count > 1) {
            const next = await this.sample(this.projectDown(failing));
            if (this.passes(next)) return { low: next.count, high: failing.count };
            failing = next;
        }
        return { low: 0, high: failing.count };
    }

    async initialBracket() {
        if (!this.hasSavedBracket) return this.locate(this.startingCount);
        const bracket = await this.revalidatedBracket();
        if (bracket.high === null) return bracket;
        return this.refine(bracket.low, bracket.high);
    }

    async revalidatedBracket() {
        const { savedLow, savedHigh } = this;
        const lowStillPasses = savedLow === 0 || this.passes(await this.sample(savedLow));
        const highStillFails = !this.passes(await this.sample(savedHigh));
        if (lowStillPasses && highStillFails) return { low: savedLow, high: savedHigh };
        return this.locate(lowStillPasses ? savedHigh : savedLow || 1);
    }

    async stabilize(initial) {
        let bracket = initial;
        for (let attempt = 0; attempt < STABILIZE_ATTEMPTS; attempt++) {
            const validation = await this.validate(bracket);
            if (validation.stable) return bracket;
            bracket = await this.rebracket(bracket, validation);
        }
        throw new Error('Capacity boundary did not stabilize');
    }

    async validate(bracket) {
        const passing = bracket.low > 0
            ? await this.sample(bracket.low, this.validationSamples)
            : null;
        const failing = bracket.high !== null
            ? await this.sample(bracket.high, this.validationSamples)
            : null;
        const passingHolds = !passing || this.passes(passing);
        const failingHolds = !failing || !this.passes(failing);
        return { passing, stable: passingHolds && failingHolds };
    }

    rebracket(bracket, { passing }) {
        const observed = this.nearestObservedBracket();
        if (observed) return this.refine(observed.low, observed.high);
        const passingFailed = passing && !this.passes(passing);
        return this.locate(passingFailed ? bracket.low : bracket.high);
    }

    result(bracket) {
        const curve = this.summaries();
        return {
            status: capacityStatus(bracket),
            thresholdMs: this.thresholdMs,
            startingCount: this.startingCount,
            historyUsed: this.historyUsed,
            passingCountLowerBound: bracket.low,
            failingCountUpperBound: bracket.high,
            passing: bracket.low > 0 ? pointAt(curve, bracket.low) : null,
            failing: bracket.high !== null ? pointAt(curve, bracket.high) : null,
            curve
        };
    }
}

export function findCapacity({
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
    return new CapacitySearch({
        measure,
        thresholdMs,
        initialCount,
        initialPassingCount,
        initialFailingCount,
        maxCount,
        searchSamples,
        validationSamples,
        tolerance
    }).run();
}
