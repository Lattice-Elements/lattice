export const NUMBER = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
export const COMPACT = new Intl.NumberFormat('en-US', { notation: 'compact' });

const WORD_START_PATTERN = /\b\w/g;

const IMPLEMENTATION_ORDER = [
    'lattice',
    'shoelace',
    'web-awesome',
    'spectrum',
    'ui5',
    'lion',
];

export function label(value) {
    return value
        .replaceAll('-', ' ')
        .replace(WORD_START_PATTERN, (letter) => letter.toUpperCase());
}

export function implementationColor(implementation) {
    return `var(--capacity-color-${implementation}, var(--ltc-color-neutral-500))`;
}

export function capacityValue(result, unit = 'fixtures') {
    if (!result?.passing) return null;
    return unit === 'dom' ? result.passing.counts.domElements : result.passing.count;
}

export function formatCapacity(result, unit = 'fixtures') {
    const value = capacityValue(result, unit);
    if (value === null) return 'Unsupported';
    return `${result.status === 'capped' ? '≥' : ''}${NUMBER.format(value)}`;
}

export function createCapacityModel(report) {
    if (!Array.isArray(report?.results) || !report.metadata)
        throw new Error('Unrecognized capacity report');

    const results = report.results;
    const components = [...new Set(results.map((result) => result.component))].sort();
    const implementations = [...new Set(results.map((result) => result.implementation))]
        .sort((a, b) => {
            const aIndex = IMPLEMENTATION_ORDER.indexOf(a);
            const bIndex = IMPLEMENTATION_ORDER.indexOf(b);
            if (aIndex === -1) return bIndex === -1 ? a.localeCompare(b) : 1;
            if (bIndex === -1) return -1;
            return aIndex - bIndex;
        });
    const byTarget = new Map(results.map((result) => [
        `${result.component}/${result.implementation}`,
        result,
    ]));

    return {
        metadata: report.metadata,
        results,
        components,
        implementations,
        result(component, implementation) {
            return byTarget.get(`${component}/${implementation}`) ?? null;
        },
        forComponent(component) {
            return results.filter((result) => result.component === component);
        },
        best(component, unit = 'fixtures') {
            return Math.max(0, ...this.forComponent(component)
                .map((result) => capacityValue(result, unit) ?? 0));
        },
        relative(result, unit = 'fixtures') {
            const value = capacityValue(result, unit);
            const best = this.best(result.component, unit);
            return value === null || best === 0 ? null : value / best * 100;
        },
    };
}
