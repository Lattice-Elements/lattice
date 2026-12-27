import { NONE } from './TableSelection.js';

function lastAdded(previousKeys, rows) {
    const previous = new Set(previousKeys);
    for (let index = rows.keys.length - 1; index >= 0; index--)
        if (!previous.has(rows.keys[index])) return rows.keys[index];
    return NONE;
}

function nearestSurvivor(previousKeys, active, isCandidate) {
    const start = previousKeys.indexOf(active);
    for (let index = start - 1; index >= 0; index--)
        if (isCandidate(previousKeys[index])) return previousKeys[index];
    for (let index = start + 1; index < previousKeys.length; index++)
        if (isCandidate(previousKeys[index])) return previousKeys[index];
    return NONE;
}

function replaceActive(selection, previousKeys, rows) {
    const keepSelection = selection.keys.size > 0;
    const isCandidate = keepSelection ? key => selection.has(key) : key => rows.has(key);
    const survivor = nearestSurvivor(previousKeys, selection.active, isCandidate);
    if (survivor !== NONE && !keepSelection)
        return selection.replace([survivor], survivor);
    selection.anchor = survivor;
    selection.focus(survivor);
}

export function reconcileSelection(selection, previousKeys, rows, selectAdded) {
    if (!previousKeys) return selection.clear();
    selection.retain(key => rows.has(key));
    const added = selectAdded ? lastAdded(previousKeys, rows) : NONE;
    if (added !== NONE) return selection.replace([added], added);
    if (selection.active === NONE || rows.has(selection.active)) return;
    replaceActive(selection, previousKeys, rows);
}
