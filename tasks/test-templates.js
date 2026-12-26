import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { getBrowserType } from './browser.js';
import { build } from './build.js';
import { TEMPLATE_SPECS } from './templates/checks.js';
import {
    packLocalPackage,
    prepareTemplateCopy,
    runCommand,
    startNodeServer,
    startStaticServer,
    withVerifiedPage,
} from './templates/helpers.js';

const CDN_BASE = 'https://unpkg.com/@lattice-elements/lattice@1/dist';
const CDN_THEME_URL = `${CDN_BASE}/css/theme/lattice-dark.css`;
const CDN_SCRIPT_URL = `${CDN_BASE}/lattice.min.js`;

async function ensureBuilt() {
    try {
        await stat(resolve('dist/lattice.min.js'));
    } catch {
        await build();
    }
}

async function runBuildTemplate(spec, dir, browser) {
    await runCommand('npm', ['install', '--no-audit', '--no-fund'], dir);
    await runCommand('npm', ['run', 'build'], dir);
    const server = await startStaticServer(join(dir, 'dist'));
    try {
        await withVerifiedPage(browser, server.url, spec.verify);
    } finally {
        await server.stop();
    }
}

async function runCdnTemplate(spec, dir, browser) {
    const indexPath = join(dir, 'index.html');
    const routes = new Map([
        ['/', {
            type: 'text/html; charset=utf-8',
            body: async () => (await readFile(indexPath, 'utf8'))
                .replace(CDN_THEME_URL, '/local/lattice-dark.css')
                .replace(CDN_SCRIPT_URL, '/local/lattice.min.js'),
        }],
        ['/local/lattice-dark.css', {
            type: 'text/css; charset=utf-8',
            body: () => readFile(resolve('dist/css/theme/lattice-dark.css')),
        }],
        ['/local/lattice.min.js', {
            type: 'text/javascript; charset=utf-8',
            body: () => readFile(resolve('dist/lattice.min.js')),
        }],
    ]);
    const server = await startStaticServer(dir, routes);
    try {
        await withVerifiedPage(browser, server.url, spec.verify);
    } finally {
        await server.stop();
    }
}

async function runServerTemplate(spec, dir, browser) {
    await runCommand('npm', ['install', '--no-audit', '--no-fund'], dir);
    const server = await startNodeServer(dir, spec.script);
    try {
        await withVerifiedPage(browser, server.url, spec.verify);
    } finally {
        await server.stop();
    }
}

const MODE_RUNNERS = {
    build: runBuildTemplate,
    cdn: runCdnTemplate,
    server: runServerTemplate,
};

function selectTemplates(requested) {
    if (!requested.length) return TEMPLATE_SPECS;
    const wanted = new Set(requested);
    const selected = TEMPLATE_SPECS.filter(spec => wanted.has(spec.name));
    if (selected.length !== wanted.size)
        throw new Error(`Unknown template(s): ${requested.join(', ')}`);
    return selected;
}

async function main() {
    const { values } = parseArgs({
        options: {
            browser: { type: 'string', default: 'chromium' },
            template: { type: 'string', multiple: true, default: [] },
        },
    });
    const specs = selectTemplates(values.template);
    await ensureBuilt();
    const tempRoot = await mkdtemp(join(tmpdir(), 'lattice-templates-'));
    const browserType = getBrowserType(values.browser);
    let browser;
    try {
        const tarballPath = await packLocalPackage(join(tempRoot, 'pack'));
        browser = await browserType.launch();
        for (const spec of specs) {
            const dir = await prepareTemplateCopy(spec.name, tempRoot, tarballPath);
            await MODE_RUNNERS[spec.mode](spec, dir, browser);
            console.log(`[template:${spec.name}] build and browser checks passed`);
        }
    } finally {
        await browser?.close();
        await rm(tempRoot, { recursive: true, force: true });
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
