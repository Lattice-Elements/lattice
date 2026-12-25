const STEPS = [1, 2, 5];
const MAX_DENSE_DECADES = 3.5;

function candidates(min, max) {
    const first = Math.floor(Math.log10(min));
    const last = Math.ceil(Math.log10(max));
    const length = last - first + 1;
    const exponents = Array.from({ length }, (_, index) => first + index);
    return exponents.flatMap((exponent) =>
        STEPS.map((step) => ({ value: step * 10 ** exponent, major: step === 1 })));
}

export function logScale(values) {
    const min = Math.max(1, Math.min(...values));
    const max = Math.max(min, ...values);
    const steps = candidates(min, max);
    const low = steps.findLast((step) => step.value <= min).value;
    const high = steps.find((step) => step.value >= max).value;
    const span = Math.log(high / low) || 1;
    const dense = Math.log10(high / low) <= MAX_DENSE_DECADES;
    const ticks = steps
        .filter((step) => step.value >= low && step.value <= high)
        .filter((step) => dense || step.major)
        .map((step) => step.value);
    return { ticks, position: (value) => Math.log(value / low) / span * 100 };
}
