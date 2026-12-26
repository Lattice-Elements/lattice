import type IconLibrary from './IconLibrary.js';

export function registerIconLibrary(
    libraryId: string,
    library: IconLibrary | (new () => IconLibrary),
    overwrite?: boolean
): void;

export function resolveLibrary(libraryId: string): IconLibrary;
