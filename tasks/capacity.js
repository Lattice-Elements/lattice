import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { compactCapacityResult } from '../bench/support/capacity-report.js';
import { findCapacity } from '../bench/support/capacity-search.js';
import { discover, withBrowser } from './browser.js';

const legacyOutputFile = resolve('benchmark-results/capacity-results.json');
const outputDirectory = resolve('benchmark-results/capacity');
const summaryOutputFile = resolve('benchmark-results/capacity-results-summary.json');

function positiveInteger(value, option, minimum = 1) {
    const number = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(number) || number < minimum) {
        throw new Error(`--${option} must be a safe integer >= ${minimum}`);
    }
    return number;
}

function timerMilliseconds(value, option) {
    const number = positiveInteger(value, option);
    if (number > 2_147_483_647) throw new Error(`--${option} must be <= 2147483647`);
    return number;
}

function positiveNumber(value, option) {
    const number = Number(value);
    if (!Number.isFinite(number) || number <= 0) throw new Error(`--${option} must be a number > 0`);
    return number;
}

async function readReport(file, warning) {
    try {
        return JSON.parse(await readFile(file, 'utf8'));
    } catch (error) {
        if (error.code !== 'ENOENT') console.warn(`${warning}: ${error.message}`);
        return null;
    }
}

function targetOutputFile(target) {
    return resolve(outputDirectory, target.component, `${target.implementation}.json`);
}

async function previousResult(config, target, legacyReport, cachedTargetReport) {
    if (config.ignoreHistory) return null;
    const report = cachedTargetReport !== undefined
        ? cachedTargetReport
        : await readReport(targetOutputFile(target), `Ignoring previous results for ${target.id}`);
    if (report?.metadata?.config?.thresholdMs === config.thresholdMs) return report.result ?? null;
    if (legacyReport?.metadata?.config?.thresholdMs !== config.thresholdMs) return null;
    return legacyReport.results?.find(entry => entry.id === target.id) ?? null;
}

async function writeJson(file, value) {
    await mkdir(dirname(file), { recursive: true });
    const temporary = `${file}.${process.pid}.tmp`;
    await writeFile(temporary, JSON.stringify(value, null, 4) + '\n');
    await rename(temporary, file);
}

async function main() {
    const { values } = parseArgs({
        options: {
            filter: { type: 'string' },
            threshold: { type: 'string', default: '1000' },
            'search-samples': { type: 'string', default: '3' },
            samples: { type: 'string', default: '10' },
            'max-count': { type: 'string', default: '50000' },
            start: { type: 'string', default: '50' },
            tolerance: { type: 'string', default: '0.01' },
            timeout: { type: 'string', default: '600000' },
            'ignore-history': { type: 'boolean', default: false },
            update: { type: 'boolean', default: false }
        },
        strict: true,
        allowPositionals: false
    });
    const config = {
        filter: values.filter ?? '',
        thresholdMs: positiveNumber(values.threshold, 'threshold'),
        searchSamples: positiveInteger(values['search-samples'], 'search-samples'),
        validationSamples: positiveInteger(values.samples, 'samples'),
        maxCount: positiveInteger(values['max-count'], 'max-count'),
        startCount: positiveInteger(values.start, 'start'),
        tolerance: positiveNumber(values.tolerance, 'tolerance'),
        timeoutMs: timerMilliseconds(values.timeout, 'timeout'),
        ignoreHistory: values['ignore-history'],
        update: values.update
    };
    if (config.validationSamples < config.searchSamples) {
        throw new Error('--samples must be >= --search-samples');
    }
    if (config.tolerance > 1) throw new Error('--tolerance must be <= 1');

    const scenarioFiles = await discover(resolve('bench/scenarios/components'), '.lifecycle.bench.js');
    const targets = scenarioFiles.map(file => {
        const implementation = basename(dirname(file));
        const component = basename(file, '.lifecycle.bench.js');
        return { component, implementation, id: `components/${component}/${implementation}` };
    }).filter(target => target.id.includes(config.filter));
    if (!targets.length) throw new Error(`No capacity targets match ${JSON.stringify(config.filter)}`);

    const legacyReport = config.ignoreHistory
        ? null
        : await readReport(legacyOutputFile, 'Ignoring legacy capacity results');
    const metadata = {
        schemaVersion: 2,
        startedAt: new Date().toISOString(),
        completedAt: null,
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
        config,
        endpoint: 'warm initial presentation',
        thresholdStatistic: 'median',
        diagnosticStatistic: 'nearest-rank p95',
        unit: 'fixture roots'
    };
    const results = [];
    let hadErrors = false;
    let skippedCount = 0;
    const skippedIds = new Set();
    await rm(summaryOutputFile, { force: true });

    for (const [index, target] of targets.entries()) {
        console.log(`[${index + 1}/${targets.length}] ${target.id}`);
        const targetStartedAt = new Date().toISOString();
        const targetReport = config.ignoreHistory
            ? null
            : await readReport(targetOutputFile(target), `Ignoring previous results for ${target.id}`);
        const reusable = targetReport?.metadata?.config?.thresholdMs === config.thresholdMs
            ? targetReport.result ?? null
            : null;
        if (!config.update && reusable && reusable.status !== 'error') {
            if (!metadata.browserVersion && targetReport?.metadata) {
                for (const key of ['browserVersion', 'userAgent', 'hardwareConcurrency', 'viewport']) {
                    if (targetReport.metadata[key] !== undefined && metadata[key] === undefined) {
                        metadata[key] = targetReport.metadata[key];
                    }
                }
            }
            results.push({ ...target, ...reusable, id: target.id });
            skippedCount++;
            skippedIds.add(target.id);
            console.log(`Skipped ${target.id} (already run; pass --update to re-run)`);
            continue;
        }
        const prior = await previousResult(config, target, legacyReport, targetReport);
        const source = `
            import { componentCapacity } from './bench/support/component-capacity.js';
            import { fixtures } from './bench/support/component-fixtures.js';
            globalThis.capacityTarget = componentCapacity(
                ${JSON.stringify(target.component)},
                ${JSON.stringify(target.implementation)},
                fixtures[${JSON.stringify(target.component)}][${JSON.stringify(target.implementation)}]
            );
        `;
        try {
            const measured = await withBrowser({ source, timeout: config.timeoutMs }, async page => {
                const targetInfo = await page.evaluate(() => ({
                    supported: globalThis.capacityTarget.supported,
                    reason: globalThis.capacityTarget.reason,
                    userAgent: navigator.userAgent,
                    hardwareConcurrency: navigator.hardwareConcurrency,
                    viewport: { width: innerWidth, height: innerHeight }
                }));
                if (!metadata.browserVersion) {
                    Object.assign(metadata, targetInfo, {
                        browserVersion: page.context().browser().version()
                    });
                    delete metadata.supported;
                    delete metadata.reason;
                }
                if (!targetInfo.supported) return { status: 'unsupported', reason: targetInfo.reason };

                await page.evaluate(() => globalThis.capacityTarget.prime());
                return findCapacity({
                    measure: count => page.evaluate(countValue =>
                        globalThis.capacityTarget.measure(countValue), count),
                    thresholdMs: config.thresholdMs,
                    initialCount: config.startCount,
                    initialPassingCount: prior?.passingCountLowerBound,
                    initialFailingCount: prior?.failingCountUpperBound,
                    maxCount: config.maxCount,
                    searchSamples: config.searchSamples,
                    validationSamples: config.validationSamples,
                    tolerance: config.tolerance
                });
            });
            results.push({
                ...target,
                ...measured
            });
        } catch (error) {
            hadErrors = true;
            results.push({ ...target, status: 'error', error: error.stack ?? String(error) });
            console.error(`${target.id}: ${error.message}`);
        }
        await writeJson(targetOutputFile(target), {
            metadata: {
                ...metadata,
                startedAt: targetStartedAt,
                completedAt: new Date().toISOString(),
                target
            },
            result: results.at(-1)
        });
    }

    metadata.completedAt = new Date().toISOString();
    await writeJson(summaryOutputFile, {
        metadata,
        results: results.map(entry => ({
            ...compactCapacityResult(entry),
            resultFile: relative(process.cwd(), targetOutputFile(entry))
        }))
    });

    console.table(results.map(entry => ({
        target: entry.id,
        status: entry.status,
        passingLowerBound: entry.passingCountLowerBound ?? '',
        failingUpperBound: entry.failingCountUpperBound ?? '',
        median: entry.passing ? entry.passing.median.toFixed(1) : '',
        p95: entry.passing ? entry.passing.p95.toFixed(1) : '',
        history: entry.historyUsed ? 'yes' : 'no',
        skipped: skippedIds.has(entry.id) ? 'yes' : 'no'
    })));
    console.log(`Capacity summary written to ${relative(process.cwd(), summaryOutputFile)}`);
    if (skippedCount > 0 && !config.update) {
        console.log(`Skipped ${skippedCount}/${results.length} target(s) with existing results; pass --update to re-run.`);
    }
    if (hadErrors) process.exitCode = 1;
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
