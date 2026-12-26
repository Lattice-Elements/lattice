import { callBenchmarks } from '../benchmark-suite.js';
import { redirectSource } from './base-source.js';
import { Comparison } from './comparison.js';

const SCENARIO_TIMEOUT_MS = 60_000;

class Side {
    constructor(id, plugins, tolerateErrors) {
        Object.assign(this, { id, plugins, tolerateErrors });
        this.samples = new Map();
        this.errors = new Map();
    }

    runnable(names) {
        return names.filter(name => !this.errors.has(name));
    }

    async run(source, names, config) {
        const selected = this.runnable(names);
        if (!selected.length) return;
        const settings = {
            ...config,
            names: selected,
            tolerateErrors: this.tolerateErrors,
            scenarioTimeout: SCENARIO_TIMEOUT_MS
        };
        const options = { source, plugins: this.plugins, timeout: config.timeout };
        const { data } = await callBenchmarks(options, 'run', settings);
        for (const result of data.results) this.record(result);
    }

    record(result) {
        if (result.error) {
            this.errors.set(result.name, result.error);
            this.samples.delete(result.name);
            return;
        }
        const samples = this.samples.get(result.name) ?? [];
        this.samples.set(result.name, [...samples, ...result.rawSamples]);
    }
}

function roundOrder(sides, round) {
    return round % 2 ? [...sides].reverse() : sides;
}

function runConfig(plan, options) {
    return {
        filter: '',
        defaultIterations: 10000,
        iterationPlan: plan,
        samples: options.samples,
        warmup: options.warmup,
        timeout: options.timeout
    };
}

export async function compareRounds({ source, baseSource, names, plan, options }) {
    const base = new Side('base', [redirectSource(baseSource)], true);
    const head = new Side('head', [], false);
    const config = runConfig(plan, options);
    for (let round = 0; round < options.rounds; round++) {
        for (const side of roundOrder([base, head], round))
            await side.run(source, names, config);
        console.log(`Round ${round + 1}/${options.rounds} complete`);
    }
    return names.map(name => new Comparison({
        name,
        iterations: plan[name],
        base: base.samples.get(name) ?? [],
        head: head.samples.get(name),
        baseError: base.errors.get(name),
        options
    }));
}
