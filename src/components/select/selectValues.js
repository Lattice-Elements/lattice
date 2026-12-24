import { wordList } from '../../core/propertyValues.js';

export function valuesFrom(value, multiple) {
    if (Array.isArray(value)) return value.map(String);
    if (value == null || value === '') return [];
    return multiple ? wordList.read(String(value)) : [String(value)];
}

export function toggled(values, value) {
    if (values.includes(value)) return values.filter(candidate => candidate !== value);
    return [...values, value];
}

export function sameValues(first, second) {
    if (first.length !== second.length) return false;
    return first.every((value, index) => value === second[index]);
}
