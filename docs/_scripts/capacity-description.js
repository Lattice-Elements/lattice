import { NUMBER, formatCapacity, label } from './capacity-model.js';

export function unitLabel(unit) {
    return unit === 'dom' ? 'DOM elements' : 'components';
}

export function unavailableDescription(heading) {
    return `${heading}. No comparable result is available.`;
}

export function resultDescription(result, unit, relative, detailed = true) {
    const heading = `${label(result.implementation)} · ${label(result.component)}`;
    if (!result.passing) return unavailableDescription(heading);
    const capacity = capacitySentence(result, unit);
    const summary = `${heading}. ${capacity}${relativeSentence(relative)}`;
    if (!detailed) return summary;
    return `${summary} ${timingSentence(result.passing)}`;
}

function capacitySentence(result, unit) {
    const amount = `${formatCapacity(result, unit)} ${unitLabel(unit)}`;
    return `${amount} rendered in under one second.`;
}

function relativeSentence(relative) {
    return relative == null ? '' : ` ${Math.round(relative)}% of the best observed.`;
}

function timingSentence(passing) {
    return `Median time: ${NUMBER.format(passing.median)} milliseconds. `
        + `95% of runs completed within ${NUMBER.format(passing.p95)} milliseconds.`;
}
