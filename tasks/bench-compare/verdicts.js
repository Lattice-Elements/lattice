export const UNREPRODUCED = { id: 'unreproduced', label: 'slower, not reproduced' };

const VERDICTS = [
    {
        id: 'missing',
        label: 'no baseline',
        matches: comparison => !comparison.base.length
    },
    {
        id: 'regression',
        label: 'slower',
        matches: (comparison, options) => comparison.ratio > 1 + options.threshold
            && comparison.slowerPValue < options.alpha
    },
    {
        id: 'improvement',
        label: 'faster',
        matches: (comparison, options) => comparison.ratio < 1 / (1 + options.threshold)
            && comparison.fasterPValue < options.alpha
    },
    {
        id: 'unchanged',
        label: 'unchanged',
        matches: () => true
    }
];

export function classify(comparison, options) {
    return VERDICTS.find(verdict => verdict.matches(comparison, options));
}
