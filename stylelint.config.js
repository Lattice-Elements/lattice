const GUIDE = 'See CSS-PERFORMANCE.md.';

export default {
    reportDescriptionlessDisables: true,
    reportInvalidScopeDisables: true,
    reportNeedlessDisables: true,
    rules: {
        'selector-pseudo-class-disallowed-list': [
            [
                'has', 'is', 'where', 'matches', 'any', '-webkit-any',
                'nth-child', 'nth-last-child', 'nth-of-type', 'nth-last-of-type',
            ],
            {
                message: pseudoClass => `${pseudoClass}() is an expensive selector. ${GUIDE}`,
            },
        ],
        'selector-not-notation': [
            'simple',
            {
                message: () => `Give :not() one simple selector; chain :not() for more. ${GUIDE}`,
            },
        ],
        'selector-max-universal': [
            0,
            {
                severity: 'warning',
                message: () => `The universal selector is a moderate-cost pattern. ${GUIDE}`,
            },
        ],
        'declaration-property-value-disallowed-list': [
            {
                display: ['grid', 'inline-grid'],
                'container-type': ['/.*/'],
            },
            {
                severity: 'warning',
                message: (property, value) => `${property}: ${value} is a moderate-cost pattern. ${GUIDE}`,
            },
        ],
        'at-rule-disallowed-list': [
            ['container'],
            {
                severity: 'warning',
                message: () => `@container is a moderate-cost pattern. ${GUIDE}`,
            },
        ],
    },
};
