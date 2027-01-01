import IconLibrary from './IconLibrary.js';
import CoreIconLibrary from './CoreIconLibrary.js';

const libraries = new Map();
const waitingIcons = new Map();

export function registerIconLibrary(libraryId, library, overwrite = false) {
    const instance = typeof library === 'function' ? new library() : library;
    if (!(instance instanceof IconLibrary))
        throw new Error('Library must be an instance of IconLibrary.');
    if (libraries.has(libraryId) && !overwrite)
        throw new Error(`Library ${libraryId} already exists`);
    libraries.set(libraryId, instance);
    reloadWaitingIcons(libraryId);
}

export function hasLibrary(libraryId) {
    return libraries.has(libraryId);
}

export function resolveLibrary(libraryId) {
    if (!libraries.has(libraryId))
        throw new Error(`Library ${libraryId} does not exist`);
    return libraries.get(libraryId);
}

export function awaitLibrary(libraryId, icon) {
    if (!waitingIcons.has(libraryId)) waitingIcons.set(libraryId, new Set());
    waitingIcons.get(libraryId).add(icon);
}

function reloadWaitingIcons(libraryId) {
    const icons = waitingIcons.get(libraryId);
    if (!icons) return;
    waitingIcons.delete(libraryId);
    for (const icon of icons) icon.loadIcon();
}

registerIconLibrary('core', CoreIconLibrary);
