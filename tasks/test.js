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
import { discover, withBrowser } from './browser.js';
import { textAssetLoaders } from './esbuild.js';
import { createDeclarations } from './types/declarations.js';

async function verifyModuleContracts() {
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

function buildRunnerSource(specs) {
    const imports = specs
        .map(path => `await import(${JSON.stringify(path)});`)
        .join('\n');
    return `
        import jasmineCore from ${JSON.stringify(JASMINE_PATH)};
        jasmineCore.installGlobals();
        const env = jasmine.getEnv();
        env.configure({ random: true });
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

function printResults(result) {
    for (const spec of result.specs) {
        console.log(`${spec.status}: ${spec.name}`);
        for (const failure of spec.failures) console.error(failure);
    }
    for (const failure of [...result.suiteFailures, ...result.failures])
        console.error(failure);
    if (result.incompleteReason) console.error(result.incompleteReason);
    console.log(`${result.specs.length} specs; ${result.status}; seed ${result.seed}`);
}

function writeCoverage(coverageMap, result) {
    coverageMap.merge(result.coverage);
    const context = report.createContext({ dir: resolve('coverage'), coverageMap });
    for (const format of ['text', 'html', 'lcovonly', 'json'])
        reports.create(format).execute(context);
}

function hasFailed(result) {
    return result.status !== 'passed'
        || !result.specs.length
        || result.suiteFailures.length > 0;
}

async function main() {
    await verifyModuleContracts();
    const { values } = parseArgs({
        options: { coverage: { type: 'boolean', default: false } }
    });
    const specs = await discover('test', '.spec.js');
    if (!specs.length) throw new Error('No Jasmine specs found in test/');
    const { coverageMap, plugins } = await prepareCoverage(values.coverage);
    const result = await withBrowser({
        source: buildRunnerSource(specs),
        plugins,
    }, page => page.evaluate(() => window.runTests()));
    printResults(result);
    if (values.coverage) writeCoverage(coverageMap, result);
    if (hasFailed(result)) process.exitCode = 1;
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
