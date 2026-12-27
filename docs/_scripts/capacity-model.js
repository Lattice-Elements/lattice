export const NUMBER = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
export const COMPACT = new Intl.NumberFormat('en-US', { notation: 'compact' });

const WORD_START_PATTERN = /\b\w/g;

const VARIANT_SUFFIX = '-provisioned';

const IMPLEMENTATION_ORDER = [
    'lattice',
    'lattice-provisioned',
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

export function isVariant(implementation) {
    return implementation.endsWith(VARIANT_SUFFIX);
}

function asVariant(result) {
    if (!result.component.endsWith(VARIANT_SUFFIX)) return result;
    return {
        ...result,
        component: result.component.slice(0, -VARIANT_SUFFIX.length),
        implementation: `${result.implementation}${VARIANT_SUFFIX}`,
    };
}

function libraryOf(implementation) {
    return isVariant(implementation)
        ? implementation.slice(0, -VARIANT_SUFFIX.length)
        : implementation;
}

function comparedComponents(results) {
    const libraries = new Map();
    for (const result of results) {
        const set = libraries.get(result.component) ?? new Set();
        set.add(libraryOf(result.implementation));
        libraries.set(result.component, set);
    }
    return [...libraries]
        .filter(([, set]) => set.size > 1)
        .map(([component]) => component)
        .sort();
}

function compareImplementations(a, b) {
    const aIndex = IMPLEMENTATION_ORDER.indexOf(a);
    const bIndex = IMPLEMENTATION_ORDER.indexOf(b);
    if (aIndex === -1) return bIndex === -1 ? a.localeCompare(b) : 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
}

export function capacityValue(result) {
    return result?.passing?.count ?? null;
}

export function formatCapacity(result) {
    const value = capacityValue(result);
    if (value === null) return 'Unsupported';
    return `${NUMBER.format(value)}${result.status === 'capped' ? '+' : ''}`;
}

export function createCapacityModel(report) {
    if (!Array.isArray(report?.results) || !report.metadata)
        throw new Error('Unrecognized capacity report');

    const allResults = report.results.map(asVariant);
    const components = comparedComponents(allResults);
    const compared = new Set(components);
    const results = allResults.filter((result) => compared.has(result.component));
    const implementations = [...new Set(results.map((result) => result.implementation))]
        .sort(compareImplementations);
    const columns = implementations.filter((candidate) => !isVariant(candidate));
    const byTarget = new Map(allResults.map((result) => [
        `${result.component}/${result.implementation}`,
        result,
    ]));

    return {
        metadata: report.metadata,
        results,
        components,
        implementations,
        columns,
        variants(implementation) {
            return implementations.filter((candidate) =>
                candidate === `${implementation}${VARIANT_SUFFIX}`);
        },
        result(component, implementation) {
            return byTarget.get(`${component}/${implementation}`) ?? null;
        },
        isCompared(component) {
            return compared.has(component);
        },
        forComponent(component) {
            return allResults.filter((result) => result.component === component);
        },
        best(component) {
            return Math.max(0, ...this.forComponent(component)
                .map((result) => capacityValue(result) ?? 0));
        },
        relative(result) {
            const value = capacityValue(result);
            const best = this.best(result.component);
            return value === null || best === 0 ? null : value / best * 100;
        },
    };
}
