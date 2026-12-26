import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { cp, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const LISTENING_PATTERN = /Listening on (http:\/\/[^\s]+)/;
const CONTENT_TYPES = {
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
};

export async function runCommand(command, args, cwd) {
    try {
        return await execFileAsync(command, args, {
            cwd,
            env: { ...process.env, CI: '1' },
            maxBuffer: 10 * 1024 * 1024,
        });
    } catch (error) {
        const output = [error.stdout, error.stderr].filter(Boolean).join('\n');
        throw new Error(`${command} ${args.join(' ')} failed in ${cwd}:\n${output}`);
    }
}

export async function packLocalPackage(packDir) {
    await mkdir(packDir, { recursive: true });
    const { stdout } = await runCommand(
        'npm',
        ['pack', '--silent', '--pack-destination', packDir],
        process.cwd(),
    );
    const filename = stdout.trim().split('\n').pop();
    return join(packDir, filename);
}

async function fileExists(path) {
    try {
        await stat(path);
        return true;
    } catch {
        return false;
    }
}

export async function prepareTemplateCopy(name, tempRoot, tarballPath) {
    const sourceDir = resolve('templates', name);
    const destDir = join(tempRoot, name);
    await cp(sourceDir, destDir, {
        recursive: true,
        filter: (src) => !src.includes('node_modules') && !src.includes('/dist'),
    });

    const pkgPath = join(destDir, 'package.json');
    if (await fileExists(pkgPath)) {
        const pkg = JSON.parse(await readFile(pkgPath, 'utf8'));
        if (pkg.dependencies?.['@lattice-elements/lattice'])
            pkg.dependencies['@lattice-elements/lattice'] = `file:${tarballPath}`;
        await writeFile(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
    }
    return destDir;
}

async function resolveStaticPath(rootDir, pathname) {
    const safePath = resolve(rootDir, `.${pathname}`);
    if (!safePath.startsWith(resolve(rootDir))) return null;
    if (await fileExists(safePath)) {
        const info = await stat(safePath);
        if (info.isFile()) return safePath;
        const indexPath = join(safePath, 'index.html');
        if (await fileExists(indexPath)) return indexPath;
    }
    const htmlPath = `${safePath}.html`;
    if (await fileExists(htmlPath)) return htmlPath;
    return null;
}

export async function startStaticServer(rootDir, routeOverrides = new Map()) {
    const server = createServer(async (request, response) => {
        const url = new URL(request.url ?? '/', 'http://127.0.0.1');
        const override = routeOverrides.get(url.pathname);
        if (override) {
            response.writeHead(200, { 'Content-Type': override.type });
            response.end(await override.body());
            return;
        }
        const filePath = await resolveStaticPath(rootDir, url.pathname);
        if (!filePath) {
            response.writeHead(404).end('Not found');
            return;
        }
        const type = CONTENT_TYPES[extname(filePath)] || 'application/octet-stream';
        response.writeHead(200, { 'Content-Type': type });
        response.end(await readFile(filePath));
    });

    await new Promise((resolvePromise, reject) => {
        server.once('error', reject);
        server.listen(0, '127.0.0.1', resolvePromise);
    });
    const url = `http://127.0.0.1:${server.address().port}`;
    const stop = () => new Promise(done => { server.close(done); });
    return { url, stop };
}

export async function startNodeServer(cwd, script) {
    const child = spawn(process.execPath, [script], {
        cwd,
        env: { ...process.env, PORT: '0', HOST: '127.0.0.1' },
        stdio: ['ignore', 'pipe', 'pipe'],
    });
    const url = await new Promise((resolvePromise, reject) => {
        let stderr = '';
        child.stderr.on('data', chunk => { stderr += chunk; });
        child.stdout.on('data', chunk => {
            const match = String(chunk).match(LISTENING_PATTERN);
            if (match) resolvePromise(match[1]);
        });
        child.once('exit', code => {
            reject(new Error(`Server exited early (${code}): ${stderr}`));
        });
    });
    const stop = () => new Promise(done => {
        child.once('exit', done);
        child.kill('SIGTERM');
    });
    return { url, stop };
}

export async function withVerifiedPage(browser, url, verify) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text());
    });
    try {
        await page.goto(url, { waitUntil: 'networkidle' });
        await verify(page);
        assert.deepEqual(errors, [], `Browser errors on ${url}`);
    } finally {
        await page.close();
    }
}
