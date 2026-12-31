import { parseArgs } from 'node:util';

const INTEGER_PATTERN = /^\d+$/;
const MAX_TIMER_MS = 2_147_483_647;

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

export function parseConfig() {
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
