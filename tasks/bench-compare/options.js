import { parseArgs } from 'node:util';

const INTEGER_PATTERN = /^\d+$/;

function integer(values, name, minimum) {
    const raw = values[name];
    const value = Number(raw);
    if (INTEGER_PATTERN.test(raw) && Number.isSafeInteger(value) && value >= minimum)
        return value;
    throw new Error(`--${name} must be a safe integer >= ${minimum}`);
}

function fraction(values, name) {
    const value = Number(values[name]);
    if (Number.isFinite(value) && value > 0 && value < 1) return value;
    throw new Error(`--${name} must be a number between 0 and 1`);
}

function readValues() {
    return parseArgs({
        options: {
            base: { type: 'string', default: 'HEAD' },
            filter: { type: 'string', default: '' },
            rounds: { type: 'string', default: '4' },
            samples: { type: 'string', default: '5' },
            warmup: { type: 'string', default: '1' },
            'target-ms': { type: 'string', default: '20' },
            threshold: { type: 'string', default: '0.25' },
            alpha: { type: 'string', default: '0.01' },
            timeout: { type: 'string', default: '900000' },
            warn: { type: 'boolean', default: false }
        },
        strict: true,
        allowPositionals: false
    }).values;
}

export function parseOptions() {
    const values = readValues();
    return {
        base: values.base,
        filter: values.filter,
        rounds: integer(values, 'rounds', 1),
        samples: integer(values, 'samples', 1),
        warmup: integer(values, 'warmup', 0),
        targetSampleMs: integer(values, 'target-ms', 1),
        threshold: fraction(values, 'threshold'),
        alpha: fraction(values, 'alpha'),
        timeout: integer(values, 'timeout', 1),
        warn: values.warn
    };
}
