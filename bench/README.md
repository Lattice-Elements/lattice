# Lattice Benchmarks

Lattice has three benchmark suites:

- **Lifecycle (`npm run bench`)** — Measures settled latency and batched throughput across Lattice and comparison libraries.
- **Regression comparison (`npm run bench:compare`)** — Compares the working tree's Lattice scenarios against a base git ref in the same session.
- **Capacity (`npm run bench:capacity`)** — Measures warm-runtime initial presentation capacity against a time budget (1,000 ms by default).

## Setup

Comparison libraries have their own `bench/package.json` and lockfile so root `npm ci` stays fast. Install them once before running cross-library comparisons, and again whenever `bench/package-lock.json` changes:

```sh
npm run bench:install
```

Without them, `npm run bench` and `npm run bench:capacity` run Lattice scenarios and skip comparison libraries with a warning. Each library has its own fixtures module at `bench/support/component-fixtures-<library>.js`.

## Lifecycle benchmarks

```sh
npm run bench
npm run bench -- --filter facade --samples 30 --iterations 10000 --warmup 10
npm run bench -- --filter /web-awesome
```

Each component fixture reports two metrics:

- **Settled latency** — Clones and connects one component, awaits its readiness contract, performs a representative property update, awaits settlement, and disconnects it.
- **Batched throughput** — Performs the same work on a batch of 50 components, connecting and mutating all of them before awaiting shared settlement. Results are normalized per component.

Registration, fixture parsing, and theme-provider setup happen outside timing. Timing uses browser `performance.now()` and excludes setup, teardown, warmup, and Playwright round trips. DOM work does not implicitly wait for layout or paint unless the scenario explicitly awaits frames.

### CLI options

- `--filter <substr>` — Case-sensitive substring match on scenario names (fails if nothing matches).
- `--samples <n>` — Measured samples per scenario (default: `20`).
- `--iterations <n>` — Operations per batch (default: `10000`, overriding scenario-specific defaults with a warning).
- `--warmup <n>` — Warmup batches (default: `5`, may be `0`).
- `--timeout <ms>` — Overall browser run timeout (default: `1800000`).

Results and raw samples are written to `benchmark-results/results.json`.

### Writing scenarios

The runner discovers `bench/scenarios/**/*.bench.js`. Each module exports a scenario object (or array of scenario objects) with unique names:

```js
export default {
    name: 'my operation',
    metric: 'custom metric',
    iterations: 100,
    operationsPerRun: 1,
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

- `run` is required; `setup` and `teardown` are optional. All hooks may return promises.
- `metric`, `batchSize`, and `operationsPerRun` are optional reporting metadata; elapsed time is divided by `iterations * operationsPerRun`.
- `setup` runs once per scenario and returns `context`. `teardown` runs in `finally` (including after failures) and must tolerate `undefined` context.
- Scenarios share a page and must clean up their own DOM/state. Keep assertions in `setup`/`teardown` so they are excluded from timing.
- See [`bench/scenarios/facade.bench.js`](scenarios/facade.bench.js) for a working example.

## Regression comparison

```sh
npm run bench:compare
npm run bench:compare -- --base master
npm run bench:compare -- --base HEAD~3 --filter components/tree
```

`bench:compare` extracts `--base` (default `HEAD`) `src/` into `build/bench-base/<commit>/` and bundles the working tree's Lattice scenarios against both versions in the same session (comparison libraries are excluded).

It calibrates iteration counts on the working tree to target `--target-ms` (`20` ms) per sample, then alternates `--rounds` (`4`) passes of `--samples` (`5`) in fresh browsers. A scenario is flagged as a regression when the head median is slower by more than `--threshold` (`0.25`) and a one-sided Mann-Whitney U test gives `p < --alpha` (`0.01`). Flagged scenarios are re-run; confirmed regressions fail the command unless `--warn` is passed.

Scenarios that throw, time out, or `requires` a custom element absent from the base ref are reported as having no baseline instead of failing. Results are written to `benchmark-results/compare.json`.

## Capacity benchmarks

See [`docs/_pages/capacity-methodology.html`](../docs/_pages/capacity-methodology.html) for full details on what is measured, the four timed phases, search algorithm, caps, and exclusions.

```sh
npm run bench:capacity
npm run bench:capacity -- --filter components/button/lattice
npm run bench:capacity -- --filter components/button/lattice --update
npm run bench:capacity -- --threshold 1000 --samples 20 --max-count 50000
npm run bench:capacity:summary
npm run bench:capacity:publish
```

### Resuming, updating, and publishing

- Each completed target is written immediately to `benchmark-results/capacity/<component>/<implementation>.json` so interrupted runs can resume.
- Targets with an existing result for the configured `--threshold` are skipped by default; pass `--update` to re-run them (combine with `--filter` for a subset), or `--ignore-history` to start from `--start`. Previous `error` results are always retried.
- Other controls: `--search-samples`, `--samples`, `--tolerance`, `--max-count`, and per-target `--timeout` (ms).
- `npm run bench:capacity:summary` aggregates available files under `benchmark-results/capacity/` into `benchmark-results/capacity-results-summary.json`.
- `npm run bench:capacity:publish` updates the tracked docs snapshot at `docs/_data/capacity-results.json`. Review and commit that file to update the charts on the docs site.
