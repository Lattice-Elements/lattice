import { existsSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';

const COMPONENTS_DIRECTORY = resolve('bench/scenarios/components');
const COMPARISON_MODULES = resolve('bench/node_modules');

function needsComparisonLibrary(file) {
    const directory = dirname(file);
    return dirname(directory) === COMPONENTS_DIRECTORY
        && basename(directory) !== 'lattice';
}

export function selectRunnable(files) {
    if (existsSync(COMPARISON_MODULES)) return files;
    const runnable = files.filter(file => !needsComparisonLibrary(file));
    const skipped = files.length - runnable.length;
    if (skipped) {
        console.warn(`Skipping ${skipped} comparison library benchmark(s). `
            + 'Run `npm run bench:install` to include them.');
    }
    return runnable;
}

export function selectLattice(files) {
    return files.filter(file => !needsComparisonLibrary(file));
}
