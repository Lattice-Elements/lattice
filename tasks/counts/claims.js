const BENCHMARK_LEAD_PATTERN = /(\d+) of (\d+) (?:benchmarked )?components/dg;
const BENCHMARK_TOTAL_PATTERN = /Explore all (\d+) components/dg;
const LIBRARY_ELEMENTS_PATTERN
    = /(\d{2,}) (?:browser-native |light-DOM )?custom elements/dg;
const LIBRARY_TOTAL_PATTERN = /(?<!Explore )all (\d{2,}) components/dgi;

export const UNCLAIMED_COUNT_PATTERN
    = /(?<![\d,.])(\d{2,3})(?![\d,]) (?:[\w-]+ ){0,2}(?:components|custom elements)\b/g;

export const IGNORED_COUNT_PHRASES = ['19 without wrapper components'];

export const COUNT_CLAIMS = [
    {
        pattern: BENCHMARK_LEAD_PATTERN,
        facts: ['leadingComponents', 'benchmarkedComponents']
    },
    { pattern: BENCHMARK_TOTAL_PATTERN, facts: ['benchmarkedComponents'] },
    { pattern: LIBRARY_ELEMENTS_PATTERN, facts: ['components'] },
    { pattern: LIBRARY_TOTAL_PATTERN, facts: ['components'] }
];
