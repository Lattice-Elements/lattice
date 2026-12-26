import { execFileSync } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve } from 'node:path';

const RELATIVE_IMPORT = /^\.\.?\//;
const ARCHIVE_BUFFER_BYTES = 256 * 1024 * 1024;
const SOURCE_DIRECTORY = resolve('src');

function git(args, options = {}) {
    return execFileSync('git', args, { maxBuffer: ARCHIVE_BUFFER_BYTES, ...options });
}

export function resolveCommit(ref) {
    const args = ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`];
    return git(args, { encoding: 'utf8' }).trim();
}

export async function extractSource(commit) {
    const directory = resolve('build/bench-base', commit);
    await rm(directory, { recursive: true, force: true });
    await mkdir(directory, { recursive: true });
    const archive = git(['archive', '--format=tar', commit, 'src']);
    execFileSync('tar', ['-x', '-C', directory], { input: archive });
    return join(directory, 'src');
}

function isInside(directory, path) {
    const offset = relative(directory, path);
    return Boolean(offset) && !offset.startsWith('..') && !isAbsolute(offset);
}

export function redirectSource(targetDirectory) {
    return {
        name: 'redirect-source',
        setup(build) {
            build.onResolve({ filter: RELATIVE_IMPORT }, args => {
                const path = resolve(args.resolveDir, args.path);
                if (!isInside(SOURCE_DIRECTORY, path)) return undefined;
                return { path: join(targetDirectory, relative(SOURCE_DIRECTORY, path)) };
            });
        }
    };
}
