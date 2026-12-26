import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const NOTABLE = new Set(['regression', 'unreproduced', 'improvement', 'missing']);

function formatMs(value) {
    return Number.isFinite(value) ? value.toFixed(5) : '—';
}

function formatChange(ratio) {
    if (!Number.isFinite(ratio)) return '—';
    const percent = (ratio - 1) * 100;
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(1)}%`;
}

function formatPValue(comparison) {
    return comparison.base.length ? comparison.slowerPValue.toFixed(4) : '—';
}

function sortableRatio(comparison) {
    return Number.isFinite(comparison.ratio) ? comparison.ratio : 0;
}

function byRatio(a, b) {
    return sortableRatio(b) - sortableRatio(a);
}

function toRow(comparison) {
    return {
        scenario: comparison.name,
        iterations: comparison.iterations,
        base: formatMs(comparison.baseMedian),
        head: formatMs(comparison.headMedian),
        change: formatChange(comparison.ratio),
        'p slower': formatPValue(comparison),
        verdict: comparison.verdict.label
    };
}

function markdownTable(comparisons) {
    const lines = [
        '| Scenario | Iterations | Base ms/op | Head ms/op | Change | p (slower) '
            + '| Verdict |',
        '| --- | ---: | ---: | ---: | ---: | ---: | --- |'
    ];
    for (const row of comparisons.map(toRow))
        lines.push(`| ${Object.values(row).join(' | ')} |`);
    return lines.join('\n');
}

function headline(regressions) {
    if (!regressions.length) return 'No confirmed regressions.';
    return `**${regressions.length} confirmed regression(s).**`;
}

function markdownSummary({ comparisons, regressions, base, commit, options }) {
    const notable = comparisons.filter(comparison => NOTABLE.has(comparison.verdict.id));
    return [
        '## Benchmark comparison',
        '',
        `Base \`${base}\` (\`${commit.slice(0, 12)}\`) against head. Threshold `
            + `${options.threshold * 100}% slower, p < ${options.alpha}, `
            + `${options.rounds} rounds × ${options.samples} samples per side.`,
        '',
        headline(regressions),
        '',
        notable.length ? markdownTable(notable) : '',
        '',
        `<details><summary>All ${comparisons.length} scenarios</summary>`,
        '',
        markdownTable(comparisons),
        '',
        '</details>',
        ''
    ].join('\n');
}

function annotate(regressions, options) {
    if (process.env.GITHUB_ACTIONS !== 'true') return;
    const level = options.warn ? 'warning' : 'error';
    for (const comparison of regressions) {
        console.log(`::${level} title=Benchmark regression::${comparison.name} `
            + `${formatChange(comparison.ratio)} (p=${formatPValue(comparison)})`);
    }
}

async function writeStepSummary(markdown) {
    const file = process.env.GITHUB_STEP_SUMMARY;
    if (file) await appendFile(file, markdown);
}

async function writeJson(report) {
    const directory = resolve('benchmark-results');
    await mkdir(directory, { recursive: true });
    const json = JSON.stringify(report, null, 4) + '\n';
    await writeFile(resolve(directory, 'compare.json'), json);
}

export async function writeReport(report) {
    const comparisons = [...report.comparisons].sort(byRatio);
    console.table(comparisons.map(toRow));
    console.log(headline(report.regressions).replaceAll('**', ''));
    annotate(report.regressions, report.options);
    await writeStepSummary(markdownSummary({ ...report, comparisons }));
    await writeJson(report);
    console.log('Results written to benchmark-results/compare.json');
}
