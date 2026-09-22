import IconLibrary from './IconLibrary.js';

const libraries = new Map();

export function registerIconLibrary(libraryId, library, overwrite = false) {
    if (typeof library?.prototype?.resolveIconSVG !== 'function')
        throw new Error('Library must be an instance of IconLibrary.');
    if (libraries.has(libraryId) && !overwrite)
        throw new Error(`Library ${libraryId} already exists`);
    libraries.set(libraryId, library);
}

export function resolveLibrary(libraryId) {
    if (!libraries.has(libraryId))
        throw new Error(`Library ${libraryId} does not exist`);
    return libraries.get(libraryId);
}
