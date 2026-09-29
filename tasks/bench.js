import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { discover, withBrowser } from './browser.js';

async function main() {
    const { values } = parseArgs({
        options: {
            filter: { type: 'string' },
            samples: { type: 'string', default: '20' },
            iterations: { type: 'string' },
            warmup: { type: 'string', default: '5' }
        },
        strict: true,
        allowPositionals: false
    });
    const config = { filter: values.filter ?? '', defaultIterations: 10000 };
    for (const key of ['samples', 'warmup']) {
        const value = Number(values[key]);
        const minimum = key === 'warmup' ? 0 : 1;
        if (!/^\d+$/.test(values[key]) || !Number.isSafeInteger(value) || value < minimum) {
            throw new Error(`--${key} must be a safe integer >= ${minimum}`);
        }
        config[key] = value;
    }
    if (values.iterations !== undefined) {
        const value = Number(values.iterations);
        if (!/^\d+$/.test(values.iterations) || !Number.isSafeInteger(value) || value < 1)
            throw new Error('--iterations must be a safe integer >= 1');
        config.iterations = value;
    }

    const files = await discover(resolve('bench/scenarios'), '.bench.js');
    if (!files.length) throw new Error('No benchmark scenarios found');
    const source = files.map((file, index) =>
        `import * as scenario${index} from ${JSON.stringify(file)};`
    ).join('\n') + '\nglobalThis.benchmarkScenarios = [' + files.map((file, index) =>
        `{ exported: scenario${index}.default, file: ${JSON.stringify(relative(process.cwd(), file))} }`
    ).join(',') + '].flatMap(({ exported, file }) => (Array.isArray(exported) ? exported : [exported])'
        + '.map(scenario => ({ scenario, file })));';

    const startedAt = new Date().toISOString();
    const result = await withBrowser({ source }, async page => {
        const data = await page.evaluate(async config => {
            const scenarios = globalThis.benchmarkScenarios;
            for (const { scenario, file } of scenarios) {
                if (!scenario || typeof scenario !== 'object' || Array.isArray(scenario)
                    || typeof scenario.name !== 'string' || !scenario.name.trim()
                    || typeof scenario.run !== 'function'
                    || (scenario.iterations !== undefined && (!Number.isSafeInteger(scenario.iterations) || scenario.iterations < 1))
                    || (scenario.operationsPerRun !== undefined && (!Number.isSafeInteger(scenario.operationsPerRun) || scenario.operationsPerRun < 1))
                    || (scenario.batchSize !== undefined && (!Number.isSafeInteger(scenario.batchSize) || scenario.batchSize < 1))
                    || (scenario.metric !== undefined && (typeof scenario.metric !== 'string' || !scenario.metric.trim()))
                    || (scenario.setup !== undefined && typeof scenario.setup !== 'function')
                    || (scenario.teardown !== undefined && typeof scenario.teardown !== 'function')) {
                    throw new Error(`Invalid benchmark scenario contract: ${file}`);
                }
            }
            const selected = scenarios.filter(({ scenario }) => scenario.name.includes(config.filter));
            if (!selected.length) throw new Error(`No benchmark scenarios match ${JSON.stringify(config.filter)}`);

            const results = [];
            for (const { scenario, file } of selected) {
                let context;
                const rawSamples = [];
                const iterations = config.iterations ?? scenario.iterations ?? config.defaultIterations;
                const operationsPerRun = scenario.operationsPerRun ?? 1;
                try {
                    context = await scenario.setup?.();
                    for (let batch = 0; batch < config.warmup; batch++) {
                        for (let iteration = 0; iteration < iterations; iteration++) {
                            await scenario.run(context);
                        }
                    }
                    for (let sample = 0; sample < config.samples; sample++) {
                        const start = performance.now();
                        for (let iteration = 0; iteration < iterations; iteration++) {
                            await scenario.run(context);
                        }
                        rawSamples.push((performance.now() - start) / (iterations * operationsPerRun));
                    }
                } finally {
                    await scenario.teardown?.(context);
                }
                results.push({
                    name: scenario.name,
                    file,
                    metric: scenario.metric ?? 'operation',
                    batchSize: scenario.batchSize,
                    iterations,
                    operationsPerRun,
                    operations: iterations * operationsPerRun,
                    iterationsOverridden: config.iterations !== undefined && scenario.iterations !== undefined
                        && config.iterations !== scenario.iterations,
                    rawSamples
                });
            }
            return {
                results,
                environment: {
                    userAgent: navigator.userAgent,
                    hardwareConcurrency: navigator.hardwareConcurrency,
                    viewport: { width: innerWidth, height: innerHeight },
                    timeOrigin: performance.timeOrigin
                }
            };
        }, config);
        data.environment.browserVersion = page.context().browser().version();
        return data;
    });

    for (const entry of result.results) {
        const sorted = [...entry.rawSamples].sort((a, b) => a - b);
        const middle = Math.floor(sorted.length / 2);
        Object.assign(entry, {
            samples: sorted.length,
            median: sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2,
            mean: sorted.reduce((sum, value) => sum + value, 0) / sorted.length,
            min: sorted[0],
            max: sorted[sorted.length - 1],
            p95: sorted[Math.ceil(sorted.length * 0.95) - 1]
        });
    }
    const report = {
        metadata: {
            startedAt,
            completedAt: new Date().toISOString(),
            nodeVersion: process.version,
            platform: process.platform,
            arch: process.arch,
            ...result.environment,
            config,
            unit: 'ms/operation',
            percentileMethod: 'nearest-rank'
        },
        results: result.results
    };
    const directory = resolve('benchmark-results');
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, 'results.json'), JSON.stringify(report, null, 4) + '\n');

    const iterations = config.iterations === undefined ? 'scenario/default iterations' : `${config.iterations} iterations`;
    const overridden = result.results.filter(entry => entry.iterationsOverridden);
    if (overridden.length) {
        console.warn(`Warning: --iterations overrides scenario defaults for ${overridden.length} selected scenario(s).`);
    }
    console.log(`Benchmarks (normalized ms/operation): ${config.samples} samples, ${iterations}, ${config.warmup} warmup batches`);
    console.table(result.results.sort((a, b) => {
        if (a.name > b.name) return 1;
        if (a.name < b.name) return -1;
        return 0;
    }).map(entry => ({
        name: entry.name,
        batchSize: entry.batchSize ?? 1,
        samples: entry.samples,
        iterations: entry.iterations,
        operations: entry.operations,
        median: entry.median.toFixed(4),
        mean: entry.mean.toFixed(4),
        min: entry.min.toFixed(4),
        max: entry.max.toFixed(4),
        p95: entry.p95.toFixed(4)
    })));
    console.log('Results written to benchmark-results/results.json');
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
