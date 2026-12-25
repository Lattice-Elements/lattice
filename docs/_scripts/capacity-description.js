import { NUMBER, formatCapacity, label } from './capacity-model.js';

export function unavailableDescription(heading) {
    return `${heading}. No comparable result is available.`;
}

export function resultDescription(result, relative, detailed = true) {
    const heading = `${label(result.implementation)} · ${label(result.component)}`;
    if (!result.passing) return unavailableDescription(heading);
    const capacity = capacitySentence(result);
    const summary = `${heading}. ${capacity}${relativeSentence(relative)}`;
    if (!detailed) return summary;
    return `${summary} ${timingSentence(result.passing)}`;
}

function capacitySentence(result) {
    return `${formatCapacity(result)} components rendered in under one second.`;
}

function relativeSentence(relative) {
    return relative == null ? '' : ` ${Math.round(relative)}% of the best observed.`;
}

function timingSentence(passing) {
    return `Median time: ${NUMBER.format(passing.median)} milliseconds. `
        + `95% of runs completed within ${NUMBER.format(passing.p95)} milliseconds.`;
}
