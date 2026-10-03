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

async function verifyModuleContracts() {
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
        target: 'es2020',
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

async function main() {
    await verifyModuleContracts();
    const { values } = parseArgs({ options: { coverage: { type: 'boolean', default: false } } });
    const specs = await discover('test', '.spec.js');
    if (!specs.length) throw new Error('No Jasmine specs found in test/');

    const coverageMap = coverage.createCoverageMap({});
    const instrumented = new Map();
    if (values.coverage) {
        await rm('coverage', { recursive: true, force: true });
        const instrumenter = createInstrumenter({ esModules: true });
        // Seed every source file so unimported code is reported as uncovered.
        for (const path of await discover('src', '.js')) {
            instrumented.set(path, instrumenter.instrumentSync(await readFile(path, 'utf8'), path));
            coverageMap.addFileCoverage(instrumenter.lastFileCoverage());
        }
    }
    const plugins = values.coverage ? [{
        name: 'source-coverage',
        setup(build) {
            build.onLoad({ filter: /\.js$/ }, args => {
                const contents = instrumented.get(args.path);
                if (contents !== undefined) return { contents, loader: 'js' };
            });
        }
    }] : [];
    const source = `
        import jasmineCore from ${JSON.stringify(resolve(jasmineCore.files.path, 'jasmine.js'))};
        jasmineCore.installGlobals();
        const env = jasmine.getEnv();
        env.configure({ random: true });
        window.runTests = async () => {
            const specs = [];
            const suiteFailures = [];
            env.addReporter({
                specDone(result) {
                    specs.push({ name: result.fullName, status: result.status,
                        failures: result.failedExpectations.map(f => f.message + '\\n' + (f.stack || '')) });
                },
                suiteDone(result) {
                    suiteFailures.push(...result.failedExpectations.map(f => f.message + '\\n' + (f.stack || '')));
                }
            });
            ${specs.map(path => `await import(${JSON.stringify(path)});`).join('\n')}
            const result = await env.execute();
            return { specs, suiteFailures, status: result.overallStatus,
                failures: result.failedExpectations.map(f => f.message + '\\n' + (f.stack || '')),
                incompleteReason: result.incompleteReason, seed: result.order.seed,
                coverage: globalThis.__coverage__ || {} };
        };
    `;
    const result = await withBrowser({
        source,
        plugins,
    }, page => page.evaluate(() => window.runTests()));
    for (const spec of result.specs) {
        console.log(`${spec.status}: ${spec.name}`);
        for (const failure of spec.failures) console.error(failure);
    }
    for (const failure of [...result.suiteFailures, ...result.failures]) console.error(failure);
    if (result.incompleteReason) console.error(result.incompleteReason);
    console.log(`${result.specs.length} specs; ${result.status}; seed ${result.seed}`);
    if (values.coverage) {
        coverageMap.merge(result.coverage);
        const context = report.createContext({ dir: resolve('coverage'), coverageMap });
        for (const format of ['text', 'html', 'lcovonly', 'json']) reports.create(format).execute(context);
    }
    if (result.status !== 'passed' || !result.specs.length || result.suiteFailures.length) process.exitCode = 1;
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
