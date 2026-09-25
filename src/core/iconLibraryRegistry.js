import IconLibrary from './IconLibrary.js';
import CoreIconLibrary from './CoreIconLibrary.js';

const libraries = new Map();

export function registerIconLibrary(libraryId, library, overwrite = false) {
    const instance = typeof library === 'function' ? new library() : library;
    if (!(instance instanceof IconLibrary) || typeof instance.resolveIconSVG !== 'function')
        throw new Error('Library must be an instance of IconLibrary.');
    if (libraries.has(libraryId) && !overwrite)
        throw new Error(`Library ${libraryId} already exists`);
    libraries.set(libraryId, instance);
}

export function resolveLibrary(libraryId) {
    if (!libraries.has(libraryId))
        throw new Error(`Library ${libraryId} does not exist`);
    return libraries.get(libraryId);
}

registerIconLibrary('core', CoreIconLibrary);
