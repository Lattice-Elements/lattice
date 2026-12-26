import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { selectRunnable } from './benchmark-targets.js';
import { discover, withBrowser } from './browser.js';

const INTEGER_PATTERN = /^\d+$/;
const RUNNER_PATH = resolve('bench/support/benchmark-runner.js');

function parseInteger(name, raw, minimum) {
    const value = Number(raw);
    if (INTEGER_PATTERN.test(raw) && Number.isSafeInteger(value) && value >= minimum)
        return value;
    throw new Error(`--${name} must be a safe integer >= ${minimum}`);
}

function parseConfig() {
    const { values } = parseArgs({
        options: {
            filter: { type: 'string' },
            samples: { type: 'string', default: '20' },
            iterations: { type: 'string' },
            warmup: { type: 'string', default: '5' },
            timeout: { type: 'string', default: '1800000' }
        },
        strict: true,
        allowPositionals: false
    });
    const config = {
        filter: values.filter ?? '',
        defaultIterations: 10000,
        samples: parseInteger('samples', values.samples, 1),
        warmup: parseInteger('warmup', values.warmup, 0),
    };
    const timeout = parseInteger('timeout', values.timeout, 1);
    if (values.iterations !== undefined)
        config.iterations = parseInteger('iterations', values.iterations, 1);
    return { config, timeout };
}

function buildSource(files) {
    const imports = files.map((file, index) => {
        return `import * as scenario${index} from ${JSON.stringify(file)};`;
    });
    const entries = files.map((file, index) => {
        const path = JSON.stringify(relative(process.cwd(), file));
        return `{ exported: scenario${index}.default, file: ${path} }`;
    });
    return [
        `import { runBenchmarks } from ${JSON.stringify(RUNNER_PATH)};`,
        ...imports,
        `const scenarios = [${entries.join(',')}].flatMap(({ exported, file }) => {`,
        '    const list = Array.isArray(exported) ? exported : [exported];',
        '    return list.map(scenario => ({ scenario, file }));',
        '});',
        'globalThis.runBenchmarks = config => runBenchmarks(scenarios, config);',
    ].join('\n');
}

async function runInBrowser(source, config, timeout) {
    return withBrowser({ source, timeout }, async page => {
        const data = await page.evaluate(options => {
            return globalThis.runBenchmarks(options);
        }, config);
        data.environment.browserVersion = page.context().browser().version();
        return data;
    });
}

function median(sorted) {
    const middle = Math.floor(sorted.length / 2);
    if (sorted.length % 2) return sorted[middle];
    return (sorted[middle - 1] + sorted[middle]) / 2;
}

function summarize(entry) {
    const sorted = [...entry.rawSamples].sort((a, b) => a - b);
    Object.assign(entry, {
        samples: sorted.length,
        median: median(sorted),
        mean: sorted.reduce((sum, value) => sum + value, 0) / sorted.length,
        min: sorted[0],
        max: sorted[sorted.length - 1],
        p95: sorted[Math.ceil(sorted.length * 0.95) - 1]
    });
}

async function writeReport(result, config, startedAt) {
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
    const json = JSON.stringify(report, null, 4) + '\n';
    await writeFile(resolve(directory, 'results.json'), json);
}

function compareNames(a, b) {
    if (a.name > b.name) return 1;
    if (a.name < b.name) return -1;
    return 0;
}

function toTableRow(entry) {
    return {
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
    };
}

function printReport(results, config) {
    const iterations = config.iterations === undefined
        ? 'scenario/default iterations'
        : `${config.iterations} iterations`;
    const overridden = results.filter(entry => entry.iterationsOverridden);
    if (overridden.length) {
        console.warn('Warning: --iterations overrides scenario defaults for '
            + `${overridden.length} selected scenario(s).`);
    }
    console.log(`Benchmarks (normalized ms/operation): ${config.samples} samples, `
        + `${iterations}, ${config.warmup} warmup batches`);
    console.table(results.sort(compareNames).map(toTableRow));
    console.log('Results written to benchmark-results/results.json');
}

async function main() {
    const { config, timeout } = parseConfig();
    const files = selectRunnable(await discover('bench/scenarios', '.bench.js'));
    if (!files.length) throw new Error('No benchmark scenarios found');
    const startedAt = new Date().toISOString();
    const result = await runInBrowser(buildSource(files), config, timeout);
    for (const entry of result.results)
        summarize(entry);
    await writeReport(result, config, startedAt);
    printReport(result.results, config);
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
