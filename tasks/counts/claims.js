const TIMES = '(?:&times;|×)';

const BENCHMARK_LEAD_PATTERN = /(\d+) of (\d+) (?:benchmarked )?components/dg;
const BENCHMARK_TOTAL_PATTERN = /Explore all (\d+) components/dg;
const LIBRARY_ELEMENTS_PATTERN
    = /(\d{2,}) (?:browser-native |light-DOM )?custom elements/dg;
const LIBRARY_TOTAL_PATTERN = /(?<!Explore )all (\d{2,}) components/dgi;
const MEDIAN_RATIO_PATTERN
    = new RegExp(`roughly\\s+(\\d+)${TIMES}\\s+(?:the|higher)\\s+median`, 'dg');
const COMPOSITE_RATIO_PATTERN = new RegExp(
    `(\\d+)${TIMES} to (\\d+)${TIMES} more capacity on\\s+composite menus`,
    'dg'
);
const PROVISIONED_RATIO_PATTERN
    = new RegExp(`\\((\\d+)${TIMES} when lazily provisioned\\)`, 'dg');
const TRAILING_ROW_PATTERN = new RegExp(
    '<a href="\\./([\\w-]+)"><code>ltc-[\\w-]+</code></a></td>\\s*'
    + '<td>([\\d,]+)</td>\\s*'
    + `<td><strong>([^<]+)</strong>: ([\\d,]+) \\(([\\d.]+)${TIMES}\\)`,
    'dg'
);

export const UNCLAIMED_COUNT_PATTERN
    = /(?<![\d,.])(\d{2,3})(?![\d,]) (?:[\w-]+ ){0,2}(?:components|custom elements)\b/g;

export const IGNORED_COUNT_PHRASES = ['19 without wrapper components'];

function factClaim(pattern, ...keys) {
    return {
        pattern,
        expected: (match, facts) => keys.map(key => ({ key, value: facts[key] }))
    };
}

function trailingRowExpected(match, facts) {
    const component = match[1];
    const row = facts.trailing[component];
    if (!row) return [];
    const fields = ['lattice', 'library', 'best', 'ratio'];
    const unchanged = { key: 'component', value: component };
    return [unchanged, ...fields.map(field => ({
        key: `${component} ${field}`,
        value: row[field]
    }))];
}

const TRAILING_ROW_CLAIM = {
    pattern: TRAILING_ROW_PATTERN,
    expected: trailingRowExpected,
    keyOf: match => match[1],
    requiredKeys: facts => Object.keys(facts.trailing),
    describeMissing: key => `capacity-methodology.html has no row for ${key}, `
        + 'which Lattice now trails; add one with a "Why" explanation',
    describeExtra: key => `capacity-methodology.html has a row for ${key}, `
        + 'which Lattice no longer trails; remove it'
};

export const COUNT_CLAIMS = [
    factClaim(BENCHMARK_LEAD_PATTERN, 'leadingComponents', 'benchmarkedComponents'),
    factClaim(BENCHMARK_TOTAL_PATTERN, 'benchmarkedComponents'),
    factClaim(LIBRARY_ELEMENTS_PATTERN, 'components'),
    factClaim(LIBRARY_TOTAL_PATTERN, 'components'),
    factClaim(MEDIAN_RATIO_PATTERN, 'medianBaselineRatio'),
    factClaim(COMPOSITE_RATIO_PATTERN, 'compositeMinRatio', 'compositeMaxRatio'),
    factClaim(PROVISIONED_RATIO_PATTERN, 'provisionedMenuRatio'),
    TRAILING_ROW_CLAIM
];
