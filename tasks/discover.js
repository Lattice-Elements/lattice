import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

export async function discoverFiles(directory, suffix) {
    const files = [];
    for (const entry of await readdir(directory, { withFileTypes: true }))
        files.push(...await discoverEntry(directory, entry, suffix));
    return files.sort();
}

async function discoverEntry(directory, entry, suffix) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return discoverFiles(path, suffix);
    if (entry.isFile() && entry.name.endsWith(suffix)) return [path];
    return [];
}
