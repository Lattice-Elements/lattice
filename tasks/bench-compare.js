import { discover } from './browser.js';
import { selectLattice } from './benchmark-targets.js';
import { buildBenchmarkSource, callBenchmarks } from './benchmark-suite.js';
import { extractSource, resolveCommit } from './bench-compare/base-source.js';
import { parseOptions } from './bench-compare/options.js';
import { writeReport } from './bench-compare/report.js';
import { compareRounds } from './bench-compare/rounds.js';
import { UNREPRODUCED } from './bench-compare/verdicts.js';

const MAX_ITERATIONS = 1_000_000;

async function calibrate(source, options) {
    const config = {
        filter: options.filter,
        defaultIterations: 10000,
        targetSampleMs: options.targetSampleMs,
        maxIterations: MAX_ITERATIONS
    };
    const browser = { source, timeout: options.timeout };
    const { data } = await callBenchmarks(browser, 'calibrate', config);
    return data;
}

function regressionNames(comparisons) {
    return comparisons
        .filter(comparison => comparison.verdict.id === 'regression')
        .map(comparison => comparison.name);
}

async function confirm(comparisons, context) {
    const names = regressionNames(comparisons);
    if (!names.length) return [];
    console.log(`Re-running ${names.length} flagged scenario(s) to confirm`);
    const rerun = await compareRounds({ ...context, names });
    const confirmed = new Set(regressionNames(rerun));
    const unreproduced = comparisons.filter(comparison => {
        return names.includes(comparison.name) && !confirmed.has(comparison.name);
    });
    for (const comparison of unreproduced) comparison.verdict = UNREPRODUCED;
    return comparisons.filter(comparison => confirmed.has(comparison.name));
}

async function main() {
    const options = parseOptions();
    const commit = resolveCommit(options.base);
    const baseSource = await extractSource(commit);
    const files = selectLattice(await discover('bench/scenarios', '.bench.js'));
    const source = buildBenchmarkSource(files);
    const plan = await calibrate(source, options);
    const names = Object.keys(plan);
    const baseLabel = `${options.base} (${commit.slice(0, 12)})`;
    console.log(`Comparing the working tree with ${baseLabel}: `
        + `${names.length} scenarios, ${options.rounds} rounds`);
    const context = { source, baseSource, plan, options };
    const comparisons = await compareRounds({ ...context, names });
    const regressions = await confirm(comparisons, context);
    await writeReport({ base: options.base, commit, options, comparisons, regressions });
    if (regressions.length && !options.warn) process.exitCode = 1;
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
