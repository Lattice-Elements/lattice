import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { basename, dirname, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { findCapacity } from '../bench/support/capacity-search.js';
import { selectRunnable } from './benchmark-targets.js';
import { discover, withBrowser } from './browser.js';

const INTEGER_PATTERN = /^\d+$/;
const MAX_TIMER_MS = 2_147_483_647;
const ENVIRONMENT_KEYS = [
    'browserVersion', 'userAgent', 'hardwareConcurrency', 'viewport'
];
const legacyOutputFile = resolve('benchmark-results/capacity-results.json');
const outputDirectory = resolve('benchmark-results/capacity');

function positiveInteger(value, option, minimum = 1) {
    const number = Number(value);
    if (INTEGER_PATTERN.test(value) && Number.isSafeInteger(number) && number >= minimum)
        return number;
    throw new Error(`--${option} must be a safe integer >= ${minimum}`);
}

function timerMilliseconds(value, option) {
    const number = positiveInteger(value, option);
    if (number > MAX_TIMER_MS) throw new Error(`--${option} must be <= ${MAX_TIMER_MS}`);
    return number;
}

function positiveNumber(value, option) {
    const number = Number(value);
    if (Number.isFinite(number) && number > 0) return number;
    throw new Error(`--${option} must be a number > 0`);
}

function parseValues() {
    return parseArgs({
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
    }).values;
}

function parseConfig() {
    const values = parseValues();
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
    if (config.validationSamples < config.searchSamples)
        throw new Error('--samples must be >= --search-samples');
    if (config.tolerance > 1) throw new Error('--tolerance must be <= 1');
    return config;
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

function matchesThreshold(report, config) {
    return report?.metadata?.config?.thresholdMs === config.thresholdMs;
}

function readTargetReport(config, target) {
    if (config.ignoreHistory) return null;
    const warning = `Ignoring previous results for ${target.id}`;
    return readReport(targetOutputFile(target), warning);
}

function reusableResult(config, targetReport) {
    if (config.update || !matchesThreshold(targetReport, config)) return null;
    const result = targetReport.result ?? null;
    return result?.status === 'error' ? null : result;
}

function previousResult(config, target, legacyReport, targetReport) {
    if (config.ignoreHistory) return null;
    if (matchesThreshold(targetReport, config)) return targetReport.result ?? null;
    if (!matchesThreshold(legacyReport, config)) return null;
    return legacyReport.results?.find(entry => entry.id === target.id) ?? null;
}

async function writeJson(file, value) {
    await mkdir(dirname(file), { recursive: true });
    const temporary = `${file}.${process.pid}.tmp`;
    await writeFile(temporary, JSON.stringify(value, null, 4) + '\n');
    await rename(temporary, file);
}

function toTarget(file) {
    const implementation = basename(dirname(file));
    const component = basename(file, '.lifecycle.bench.js');
    const path = relative(process.cwd(), file).replaceAll('\\', '/');
    const id = `components/${component}/${implementation}`;
    return { component, implementation, scenarioModule: `./${path}`, id };
}

async function discoverTargets(filter) {
    const directory = resolve('bench/scenarios/components');
    const files = await discover(directory, '.lifecycle.bench.js');
    const matching = files.filter(file => toTarget(file).id.includes(filter));
    const targets = selectRunnable(matching).map(toTarget);
    if (!targets.length)
        throw new Error(`No capacity targets match ${JSON.stringify(filter)}`);
    return targets;
}

function createMetadata(config) {
    return {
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
}

function adoptEnvironment(metadata, source) {
    if (metadata.browserVersion || !source) return;
    for (const key of ENVIRONMENT_KEYS) {
        if (source[key] !== undefined && metadata[key] === undefined)
            metadata[key] = source[key];
    }
}

function fixturesModule(target) {
    return `./bench/support/component-fixtures-${target.implementation}.js`;
}

function targetSource(target) {
    const component = JSON.stringify(target.component);
    const implementation = JSON.stringify(target.implementation);
    return `
        import lifecycleScenarios from ${JSON.stringify(target.scenarioModule)};
        import { componentCapacity } from './bench/support/component-capacity.js';
        import { fixtures } from ${JSON.stringify(fixturesModule(target))};
        if (!lifecycleScenarios)
            throw new Error('Capacity adapter did not export lifecycle scenarios');
        globalThis.capacityTarget = componentCapacity(
            ${component},
            ${implementation},
            fixtures[${component}]
        );
    `;
}

function readTargetInfo() {
    return {
        supported: globalThis.capacityTarget.supported,
        reason: globalThis.capacityTarget.reason,
        userAgent: navigator.userAgent,
        hardwareConcurrency: navigator.hardwareConcurrency,
        viewport: { width: innerWidth, height: innerHeight }
    };
}

function recordBrowser(metadata, targetInfo, page) {
    if (metadata.browserVersion) return;
    const { userAgent, hardwareConcurrency, viewport } = targetInfo;
    Object.assign(metadata, {
        userAgent,
        hardwareConcurrency,
        viewport,
        browserVersion: page.context().browser().version()
    });
}

function searchCapacity(page, config, prior) {
    return findCapacity({
        measure: count => page.evaluate(value => {
            return globalThis.capacityTarget.measure(value);
        }, count),
        thresholdMs: config.thresholdMs,
        initialCount: config.startCount,
        initialPassingCount: prior?.passingCountLowerBound,
        initialFailingCount: prior?.failingCountUpperBound,
        maxCount: config.maxCount,
        searchSamples: config.searchSamples,
        validationSamples: config.validationSamples,
        tolerance: config.tolerance
    });
}

function measureTarget({ config, metadata }, target, prior) {
    const options = { source: targetSource(target), timeout: config.timeoutMs };
    return withBrowser(options, async page => {
        const targetInfo = await page.evaluate(readTargetInfo);
        recordBrowser(metadata, targetInfo, page);
        if (!targetInfo.supported)
            return { status: 'unsupported', reason: targetInfo.reason };
        await page.evaluate(() => globalThis.capacityTarget.prime());
        return searchCapacity(page, config, prior);
    });
}

async function runTarget(run, target, targetReport) {
    const prior = previousResult(run.config, target, run.legacyReport, targetReport);
    try {
        return { ...target, ...await measureTarget(run, target, prior) };
    } catch (error) {
        run.hadErrors = true;
        console.error(`${target.id}: ${error.message}`);
        return { ...target, status: 'error', error: error.stack ?? String(error) };
    }
}

async function processTarget(run, target) {
    const startedAt = new Date().toISOString();
    const targetReport = await readTargetReport(run.config, target);
    const reusable = reusableResult(run.config, targetReport);
    if (reusable) {
        adoptEnvironment(run.metadata, targetReport.metadata);
        run.skippedIds.add(target.id);
        console.log(`Skipped ${target.id} (already run; pass --update to re-run)`);
        return { ...target, ...reusable, id: target.id };
    }
    const result = await runTarget(run, target, targetReport);
    await writeJson(targetOutputFile(target), {
        metadata: {
            ...run.metadata,
            startedAt,
            completedAt: new Date().toISOString(),
            target
        },
        result
    });
    return result;
}

function formatStatistic(entry, key) {
    return entry.passing ? entry.passing[key].toFixed(1) : '';
}

function printResults(results, run) {
    console.table(results.map(entry => ({
        target: entry.id,
        status: entry.status,
        passingLowerBound: entry.passingCountLowerBound ?? '',
        failingUpperBound: entry.failingCountUpperBound ?? '',
        median: formatStatistic(entry, 'median'),
        p95: formatStatistic(entry, 'p95'),
        history: entry.historyUsed ? 'yes' : 'no',
        skipped: run.skippedIds.has(entry.id) ? 'yes' : 'no'
    })));
    const skipped = run.skippedIds.size;
    if (skipped > 0 && !run.config.update) {
        console.log(`Skipped ${skipped}/${results.length} target(s) with existing `
            + 'results; pass --update to re-run.');
    }
}

async function main() {
    const config = parseConfig();
    const targets = await discoverTargets(config.filter);
    const legacyReport = config.ignoreHistory
        ? null
        : await readReport(legacyOutputFile, 'Ignoring legacy capacity results');
    const run = {
        config,
        legacyReport,
        metadata: createMetadata(config),
        skippedIds: new Set(),
        hadErrors: false
    };
    const results = [];
    for (const [index, target] of targets.entries()) {
        console.log(`[${index + 1}/${targets.length}] ${target.id}`);
        results.push(await processTarget(run, target));
    }
    printResults(results, run);
    if (run.hadErrors) process.exitCode = 1;
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
