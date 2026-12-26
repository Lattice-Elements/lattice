import { relative, resolve } from 'node:path';
import { withBrowser } from './browser.js';

const RUNNER_PATH = resolve('bench/support/benchmark-runner.js');

export function buildBenchmarkSource(files) {
    const imports = files.map((file, index) => {
        return `import * as scenario${index} from ${JSON.stringify(file)};`;
    });
    const entries = files.map((file, index) => {
        const path = JSON.stringify(relative(process.cwd(), file));
        return `{ exported: scenario${index}.default, file: ${path} }`;
    });
    return [
        'import { calibrateBenchmarks, runBenchmarks } from '
            + `${JSON.stringify(RUNNER_PATH)};`,
        ...imports,
        `const scenarios = [${entries.join(',')}].flatMap(({ exported, file }) => {`,
        '    const list = Array.isArray(exported) ? exported : [exported];',
        '    return list.map(scenario => ({ scenario, file }));',
        '});',
        'globalThis.benchmarks = {',
        '    run: config => runBenchmarks(scenarios, config),',
        '    calibrate: config => calibrateBenchmarks(scenarios, config),',
        '};',
    ].join('\n');
}

export function callBenchmarks(options, method, config) {
    return withBrowser(options, async page => {
        const data = await page.evaluate(([name, settings]) => {
            return globalThis.benchmarks[name](settings);
        }, [method, config]);
        return { data, browserVersion: page.context().browser().version() };
    });
}
