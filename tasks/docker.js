import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const PLAYWRIGHT_PACKAGE = resolve('node_modules/playwright/package.json');

async function playwrightImage() {
    const { version } = JSON.parse(await readFile(PLAYWRIGHT_PACKAGE, 'utf8'));
    return `mcr.microsoft.com/playwright:v${version}-noble`;
}

export async function runInDocker(script, args = []) {
    const image = await playwrightImage();
    const dockerArgs = [
        'run', '--rm', '--ipc=host',
        '-v', `${process.cwd()}:/work`,
        '-w', '/work',
        image,
        'node', script, ...args,
    ];
    return await new Promise((resolvePromise, reject) => {
        const child = spawn('docker', dockerArgs, { stdio: 'inherit' });
        child.once('error', reject);
        child.once('exit', code => resolvePromise(code ?? 1));
    });
}
