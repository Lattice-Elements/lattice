import type IconLibrary from './IconLibrary.js';

export function registerIconLibrary(
    libraryId: string,
    library: IconLibrary | (new () => IconLibrary),
    overwrite?: boolean
): void;

export function resolveLibrary(libraryId: string): IconLibrary;

export function hasLibrary(libraryId: string): boolean;

export function awaitLibrary(libraryId: string, icon: { loadIcon(): Promise<void> }): void;
