import assert from 'node:assert/strict';
import { readFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import esbuild from 'esbuild';
import { createInstrumenter } from 'istanbul-lib-instrument';
import coverage from 'istanbul-lib-coverage';
import report from 'istanbul-lib-report';
import reports from 'istanbul-reports';
import jasmineCore from 'jasmine-core';
import { BROWSER_NAMES, discover, getBrowserType, withBrowser } from './browser.js';
import { runInDocker } from './docker.js';
import { flatCssPlugin, textAssetLoaders } from './esbuild.js';
import { createDeclarations } from './types/declarations.js';

async function verifyModuleContracts(browser) {
    await createDeclarations();
    const selectiveBundle = await esbuild.build({
        stdin: {
            contents: `
                import { register, LatticeDivider } from './src/index.js';
                register(LatticeDivider);
            `,
            resolveDir: process.cwd(),
            sourcefile: 'selective-entry.js',
        },
        bundle: true,
        write: false,
        format: 'esm',
        metafile: true,
        target: 'es2022',
        loader: textAssetLoaders,
        plugins: [flatCssPlugin],
    });
    const output = Object.values(selectiveBundle.metafile.outputs)[0];
    const componentInputs = Object.keys(output.inputs)
        .filter(path => path.startsWith('src/components/'))
        .sort();
    assert.deepEqual(componentInputs, [
        'src/components/divider/DividerPresenter.js',
        'src/components/divider/LatticeDivider.js',
        'src/components/divider/divider.css',
    ]);

    const registeredOnImport = await withBrowser({
        browser,
        source: `
            import { LatticeDivider } from './src/index.js';
            window.importedComponent = LatticeDivider;
        `,
    }, page => page.evaluate(() => ({
        imported: window.importedComponent.name,
        registered: Boolean(customElements.get('ltc-divider')),
    })));
    assert.equal(registeredOnImport.imported, 'LatticeDivider');
    assert.equal(registeredOnImport.registered, false);
}

const JAVASCRIPT_PATTERN = /\.js$/;
const JASMINE_PATH = resolve(jasmineCore.files.path, 'jasmine.js');

function createCoveragePlugin(instrumented) {
    return {
        name: 'source-coverage',
        setup(build) {
            build.onLoad({ filter: JAVASCRIPT_PATTERN }, args => {
                const contents = instrumented.get(args.path);
                if (contents !== undefined) return { contents, loader: 'js' };
            });
        }
    };
}

async function prepareCoverage(enabled) {
    const coverageMap = coverage.createCoverageMap({});
    if (!enabled) return { coverageMap, plugins: [] };
    await rm('coverage', { recursive: true, force: true });
    const instrumenter = createInstrumenter({ esModules: true });
    const instrumented = new Map();
    for (const path of await discover('src', '.js')) {
        const source = await readFile(path, 'utf8');
        instrumented.set(path, instrumenter.instrumentSync(source, path));
        coverageMap.addFileCoverage(instrumenter.lastFileCoverage());
    }
    return { coverageMap, plugins: [createCoveragePlugin(instrumented)] };
}

function buildRunnerSource(specs, seed) {
    const imports = specs
        .map(path => `await import(${JSON.stringify(path)});`)
        .join('\n');
    return `
        import jasmineCore from ${JSON.stringify(JASMINE_PATH)};
        jasmineCore.installGlobals();
        const env = jasmine.getEnv();
        env.configure({ random: true, seed: ${JSON.stringify(seed ?? null)} });
        const describeFailure = f => f.message + '\\n' + (f.stack || '');
        window.runTests = async () => {
            const specs = [];
            const suiteFailures = [];
            env.addReporter({
                specDone(result) {
                    specs.push({
                        name: result.fullName,
                        status: result.status,
                        failures: result.failedExpectations.map(describeFailure)
                    });
                },
                suiteDone(result) {
                    suiteFailures.push(
                        ...result.failedExpectations.map(describeFailure)
                    );
                }
            });
            ${imports}
            const result = await env.execute();
            return {
                specs,
                suiteFailures,
                status: result.overallStatus,
                failures: result.failedExpectations.map(describeFailure),
                incompleteReason: result.incompleteReason,
                seed: result.order.seed,
                coverage: globalThis.__coverage__ || {}
            };
        };
    `;
}

function printResults(browser, result) {
    for (const spec of result.specs) {
        console.log(`${spec.status}: ${spec.name}`);
        for (const failure of spec.failures) console.error(failure);
    }
    for (const failure of [...result.suiteFailures, ...result.failures])
        console.error(failure);
    if (result.incompleteReason) console.error(result.incompleteReason);
    console.log(
        `[${browser}] ${result.specs.length} specs; ${result.status}; seed ${result.seed}`
    );
}

function writeCoverage(coverageMap) {
    const context = report.createContext({ dir: resolve('coverage'), coverageMap });
    for (const format of ['text', 'html', 'lcovonly', 'json'])
        reports.create(format).execute(context);
}

function hasFailed(result) {
    return result.status !== 'passed'
        || !result.specs.length
        || result.suiteFailures.length > 0;
}

function resolveBrowsers(value) {
    if (value === 'all') return [...BROWSER_NAMES];
    const names = value.split(',').map(name => name.trim()).filter(Boolean);
    if (!names.length) getBrowserType(value);
    for (const name of names) getBrowserType(name);
    return names;
}

function dockerArgs(values) {
    const args = ['--browser', values.browser];
    if (values.coverage) args.push('--coverage');
    if (values.seed) args.push('--seed', values.seed);
    return args;
}

async function main() {
    const { values } = parseArgs({
        options: {
            browser: { type: 'string', default: 'chromium' },
            coverage: { type: 'boolean', default: false },
            docker: { type: 'boolean', default: false },
            seed: { type: 'string' },
        }
    });
    if (values.docker) {
        process.exitCode = await runInDocker('tasks/test.js', dockerArgs(values));
        return;
    }
    const browsers = resolveBrowsers(values.browser);
    await verifyModuleContracts(browsers[0]);
    const specs = await discover('test', '.spec.js');
    if (!specs.length) throw new Error('No Jasmine specs found in test/');
    const { coverageMap, plugins } = await prepareCoverage(values.coverage);
    const source = buildRunnerSource(specs, values.seed);
    for (const browser of browsers) {
        const result = await withBrowser({
            browser,
            source,
            plugins,
        }, page => page.evaluate(() => window.runTests()));
        printResults(browser, result);
        if (values.coverage) coverageMap.merge(result.coverage);
        if (hasFailed(result)) process.exitCode = 1;
    }
    if (values.coverage) writeCoverage(coverageMap);
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
