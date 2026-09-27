# Lattice

A browser component library.

## Documentation

The static documentation site lives in [`docs/`](docs/README.md), with component
references, development guides, and GitHub Pages / Codeberg Pages publishing
instructions. Build and serve it locally, rebuilding when documentation or
library source changes:

```sh
npm run docs:dev
```

Then open http://127.0.0.1:8081. Use `npm run docs:dev -- --port 8000` to
choose a different port.

The docs include generated pages, syntax-highlighted editable examples, and a
bundled snapshot of the current components. Edit page content in `docs/_pages/`
and the shared shell in `docs/_layout.html`, then run `npm run build:docs` to
regenerate the site. Run the same command after changing library source.
`npm run test:docs` checks every page, navigation, and live examples in Chromium.

## Development

Use Node.js 22 or newer. Install dependencies and the Playwright Chromium browser:

```sh
npm ci
npm run test:install
npm run build
```

On Linux machines missing browser libraries, use `npx playwright install --with-deps chromium`.

## Unit Tests

```sh
npm test
npm run test:unit
npm run test:coverage
```

The runner discovers `test/**/*.spec.js`, bundles source imports with esbuild,
and executes Jasmine in headless Playwright Chromium. Jasmine globals such as
`describe`, `it`, `expect`, and `jasmine` are available in specs. Tests can use
the real browser DOM; clean up fixtures in `afterEach`. See
`test/core/shared.spec.js` for property and method forwarding examples.

Specs run in randomized order and print their seed. Failed expectations,
suite failures, browser errors, timeouts, and empty test runs fail the command.
Jasmine's default per-spec timeout applies, with a 120-second overall browser
runner timeout.

Coverage instruments `src/**/*.js` before bundling, including unimported files
as uncovered. Tests, dependencies, and runner code are excluded. Reports are
written to `coverage/index.html`, `coverage/lcov.info`, and
`coverage/coverage-final.json`, plus a terminal summary. There is no coverage
threshold yet; the initial example covers only a small portion of the library.

## Benchmarks

```sh
npm run bench
npm run bench -- --filter facade --samples 30 --iterations 10000 --warmup 10
```

The runner discovers `bench/scenarios/**/*.bench.js`. Each module exports a
scenario object with a unique descriptive name and these lifecycle functions:

```js
export default {
    name: 'my operation',
    iterations: 100,
    setup() {
        return { root: document.createElement('div') };
    },
    run(context) {
        context.root.textContent = 'updated';
    },
    teardown(context) {
        context?.root.remove();
    }
};
```

`run` is required; `setup` and `teardown` are optional. All hooks may return
promises. Setup runs once per scenario and returns its context. Teardown runs
in `finally`, including after a failure; it must tolerate undefined context if
setup failed. Scenarios share a page and must clean up their own state.
Keep assertions in setup/teardown to avoid including them in measurements.
See `bench/scenarios/facade.bench.js` for a working library example.

Defaults are 5 warmup batches, 20 measured samples, and 10,000 operations per
batch. A scenario may set `iterations` to use a more appropriate default for an
expensive operation. The `--iterations` option overrides all scenario defaults.
`--filter` selects scenario names by case-sensitive substring; no matches fail
the command. Sample and iteration counts must be positive integers; warmup may
be zero. Timing uses browser `performance.now()`, excludes setup, teardown,
warmup, and Playwright round trips, and includes invocation/await overhead. One
operation means one call to `run`. DOM work does not implicitly wait for layout
or paint; explicitly await frames if that is what you measure. Increase
iterations when measuring fast operations to reduce timer-resolution noise.
Coverage is never enabled for benchmarks.

The console reports mean, median, minimum, maximum, and nearest-rank p95 in
milliseconds per operation. `benchmark-results/results.json` contains those
statistics, raw samples, configuration, timestamps, and environment metadata.
Scenario errors and timeouts fail the command. Timings are informational,
without noisy shared-runner performance thresholds.

## CI

Separate GitHub Actions workflows run unit tests with coverage and benchmarks
on pushes, pull requests, and manual dispatch. Both use Node.js 22 and Chromium,
and upload their respective reports as workflow artifacts. Generated reports,
build outputs, and dependencies are ignored by Git.
