# Developing Lattice

## Setup

Use Node.js 22 or newer. Install dependencies and the Playwright browsers:

```sh
npm ci
npm run test:install
npm run build
```

On Linux machines missing browser libraries, use `npx playwright install --with-deps chromium firefox webkit`. On non-Ubuntu Linux distributions where Playwright's WebKit build lacks host libraries, pass `--docker` to run inside the matching Playwright Docker image (for example, `npm run test:webkit -- --docker` or `npm run test:browsers -- --docker`).

The build also writes TypeScript declarations next to the ESM files. They come from
the component doc blocks and the hand-written `.d.ts` files in `src/`, and the build
fails if a doc block does not match its component. `npm run test:types` compiles
`test/types/consumer.ts` against the built package.

## Documentation

The static documentation site lives in `docs/`, with component references and
development guides. Build and serve it locally, rebuilding when documentation or
library source changes:

```sh
npm run dev:docs
```

Then open http://127.0.0.1:8081. Use `npm run dev:docs -- --port 8000` to
choose a different port.

The docs include generated pages, syntax-highlighted editable examples, and a
bundled snapshot of the current components. Edit page content in `docs/_pages/`
and the shared shell in `docs/_layout.html`, then run `npm run build:docs` to
regenerate the site. Run the same command after changing library source.
`npm run test:docs` checks every page, navigation, and live examples in Chromium.

### Publishing

The Docs workflow builds, tests, and deploys the site to GitHub Pages on every push
to `main` or `master`, and on manual dispatch. In the GitHub repository, set
**Settings → Pages → Source** to **GitHub Actions** before the first deployment.

The benchmark charts read the tracked snapshot at `docs/_data/capacity-results.json`,
so new benchmark runs do not change the site until you publish them:

```sh
npm run bench:capacity:publish
```

This summarizes the local results in `benchmark-results/capacity/` and replaces the
snapshot. Review and commit the change. Without the snapshot, `build:docs` warns and
leaves the charts unavailable, and the Docs workflow fails.

## Unit Tests

```sh
npm test
npm run test:unit
npm run test:firefox
npm run test:webkit
npm run test:browsers
npm run test:coverage
```

The runner discovers `test/**/*.spec.js`, bundles source imports with esbuild,
and executes Jasmine in headless Playwright (Chromium by default; pass
`--browser chromium`, `--browser firefox`, `--browser webkit`, a comma-separated
list, or `--browser all`). Jasmine globals such as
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
npm run bench -- --filter /web-awesome
npm run bench -- --filter /lion
npm run bench -- --filter /ui5
npm run bench -- --filter /spectrum
```

The comparison libraries have their own `bench/package.json` and lockfile, so
`npm ci` in the repository root does not install them. Install them once before
comparing libraries, and again whenever `bench/package-lock.json` changes:

```sh
npm run bench:install
```

Without them, `npm run bench` and `npm run bench:capacity` run the Lattice
scenarios and skip the rest with a warning. Each library has its own fixtures
module, `bench/support/component-fixtures-<library>.js`, which registers that
library's components and nothing else.

The component lifecycle scenarios compare Lattice with several
framework-agnostic custom element libraries. Each fixture produces two distinct
metrics:

- **Settled latency** clones and connects one component, awaits its readiness
  contract, performs a representative property update, awaits that update, and
  disconnects it.
- **Batched throughput** performs the same work on a fixed batch of 50
  components. All components are connected and mutated before shared framework
  settlement is awaited. Results are normalized per component.

Registration, fixture parsing, and settled theme-provider creation happen
outside the timed operation. Batched throughput represents bulk rendering; it
must not be interpreted as single-component latency.

| Library | Benchmarked components | Notes |
| --- | --- | --- |
| Lattice | alert, badge, button, button group, card, checkbox, data table, details, dialog, divider, drawer, dropdown, icon, input, menu, menu item, multi-select, nested menu, nested menu (provisioned), option, popup, progress bar, radio, radio button, radio group, range, router, select, shadow, split panel, switch, tab, tab panel, tabs, tag, textarea, tooltip, tree, tree item, view, visually hidden | Reference implementations that currently have lifecycle scenarios |
| Shoelace | alert, badge, button, button group, card, checkbox, details, dialog, divider, drawer, dropdown, icon, input, menu, menu item, multi-select, nested menu, option, popup, progress bar, radio, radio button, radio group, range, select, split panel, switch, tab, tab panel, tabs, tag, textarea, tooltip, tree, tree item, visually hidden | All planned component names except `shadow`, plus a nested menu scenario |
| Web Awesome | alert, badge, button, button group, card, checkbox, details, dialog, divider, drawer, dropdown, icon, input, menu, menu item, multi-select, option, popup, progress bar, radio, radio button, radio group, range, select, split panel, switch, tab, tab panel, tabs, tag, textarea, tooltip, tree, tree item | All planned component names except `shadow` and `visually-hidden`; `wa-dropdown` and `wa-dropdown-item` also represent menu and menu item |
| Lion | button, checkbox, details, dialog, drawer, icon, input, multi-select, option, radio, radio group, range, select, switch, tabs, textarea, tooltip | Unstyled white-label components; only public visual primitives with reasonably matching behavior are included |
| UI5 Web Components | alert, badge, button, button group, card, checkbox, details, dialog, divider, dropdown, icon, input, menu, menu item, multi-select, option, popup, progress bar, radio, range, select, switch, tab, tabs, tag, textarea, tree, tree item | Non-Lit implementation; popup-open fixtures disable bulk throughput where simultaneous open components are not meaningful |
| Spectrum Web Components | alert, badge, button, button group, card, checkbox, details, dialog, divider, dropdown, icon, input, menu, menu item, option, popup, progress bar, radio, radio group, range, select, switch, tab, tab panel, tabs, tag, textarea, tooltip | Runs under the light, medium `sp-theme`; compositional equivalents are used where Spectrum has no single wrapper element |

Coverage is based on every folder currently present under `src/components`,
including folders reserved for planned Lattice components. Only reasonably
equivalent primitives are included; an absent scenario is preferable to
benchmarking a component with materially different behavior.
The additional customized Web Awesome dropdown scenario exercises its trigger,
positioning, item variants, slots, and submenu support. The Lattice dropdown
scenario matches the plainer Shoelace fixture. The nested menu scenario covers
submenus instead: a dropdown whose menu holds three submenus of four checkbox
items each, modelled on a nested select-like field. The provisioned variant builds
the same menu from data with `provision()`, which creates each submenu's items
only when that submenu first opens.
The data table, router, shadow, and view have no counterpart scenarios. The
comparison libraries either lack a table or, like UI5's experimental virtualizer,
leave rendering visible rows to the consumer, and none ships a standalone router,
lazy view, or shadow-root wrapper. Their Lattice scenarios still run so each one's
docs page can show its capacity, but the capacity page leaves out components only
one library implements, since a single result always ranks first. The data table
scenario virtualizes 1,000 rows and then sorts them; the router switches between two
views; the view activates from a template; and the shadow projects a button.
Scenarios are named after Lattice components, so each component's docs page can
show its results: the progress bar scenario compares each library's progress bar,
and the tabs scenario compares each library's tab group. Lattice's tabs scenario is
`ltc-tabs` publishing to an `ltc-router` inside an `ltc-scope` wrapper, and its tab
panel scenario is an `ltc-view`. Its radio button scenario is `ltc-radio variant="button"`, and its switch scenario is
`ltc-checkbox variant="switch"`.
FAST Components was considered but is deprecated on npm, while FAST Element is
an authoring framework rather than a prebuilt component library. Radix UI was
also considered, but its primitives are React components rather than custom
elements and require a separately scoped framework/runtime benchmark.

The runner discovers `bench/scenarios/**/*.bench.js`. Each module exports a
scenario object, or an array of scenario objects, with unique descriptive names
and these lifecycle functions:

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

`run` is required; `setup` and `teardown` are optional. `metric`, `batchSize`,
and `operationsPerRun` are optional reporting metadata. Elapsed time is divided
by `iterations * operationsPerRun`. All hooks may return promises. Setup runs
once per scenario and returns its context. Teardown runs in `finally`, including
after a failure; it must tolerate undefined context if setup failed. Scenarios
share a page and must clean up their own state. Keep assertions in
setup/teardown to avoid including them in measurements. See
`bench/scenarios/facade.bench.js` for a working library example.

Defaults are 5 warmup batches, 20 measured samples, and 10,000 operations per
batch. A scenario may set `iterations` to use a more appropriate default for an
expensive operation. The `--iterations` option overrides all scenario defaults.
The runner warns when that override replaces a scenario-specific value; large
overrides can make frame-bound scenarios take minutes.
`--filter` selects scenario names by case-sensitive substring; no matches fail
the command. Sample and iteration counts must be positive integers; warmup may
be zero. `--timeout` limits the whole browser run in milliseconds and defaults
to 1,800,000 (30 minutes). Timing uses browser `performance.now()`, excludes setup, teardown,
warmup, and Playwright round trips, and includes invocation/await overhead. One
operation normally means one call to `run`; scenarios with `operationsPerRun`
normalize one call across that many operations. DOM work does not implicitly
wait for layout or paint; explicitly await frames if that is what you measure.
UI5 settlement and Spectrum menu's public completion contract can cross
animation-frame boundaries, so their settled latency includes scheduler delay
and should not be read as JavaScript CPU time. UI5's popup-open menu additionally
awaits its public `open` event and is intentionally excluded from inline-menu
throughput comparisons. Increase iterations when measuring fast operations to
reduce timer-resolution noise. Coverage is never enabled for benchmarks.

The console reports metric type, batch size, operations per sample, throughput,
and mean, median, minimum, maximum, and nearest-rank p95 in normalized
milliseconds per operation. `benchmark-results/results.json` contains those
statistics, raw samples, configuration, scenario metadata, timestamps, and
environment metadata. Scenario errors and timeouts fail the command. Timings
from `npm run bench` are informational; regressions are gated by the
comparison below.

### Regression comparison

```sh
npm run bench:compare
npm run bench:compare -- --base master
npm run bench:compare -- --base HEAD~3 --filter components/tree
```

The comparison measures the working tree's Lattice scenarios against the `src/`
of `--base` (default `HEAD`) in the same session, so machine speed and drift
affect both sides equally. It extracts the base `src/` into
`build/bench-base/<commit>/` and bundles the working tree's scenarios and
fixtures against it, so only the library differs. Comparison libraries are never
included.

It first calibrates each scenario on the working tree so one sample takes about
`--target-ms` (20 ms), avoiding timer-resolution noise, and uses the same
iteration counts on both sides. It then runs `--rounds` (4) alternating base and
head passes of `--samples` (5) samples each, in fresh browsers. A scenario is a
regression when the head median is more than `--threshold` (0.25) slower and a
one-sided Mann-Whitney U test gives p < `--alpha` (0.01). Flagged scenarios are
re-run, and only regressions that reproduce are reported as confirmed; confirmed
regressions fail the command unless `--warn` is passed.

On the base side, a scenario that throws, times out, or `requires` a custom
element the base does not define is reported as having no baseline rather than
failing. Lifecycle scenarios derive `requires` from their fixture markup; other
scenarios may list the tags they need. When a change alters a fixture, both sides
run the altered fixture, which may exercise APIs the base handles differently.

The console and `benchmark-results/compare.json` contain every comparison and
its raw samples. Under GitHub Actions the command also writes a job summary and
annotates confirmed regressions.

### Capacity benchmarks

```sh
npm run bench:capacity
npm run bench:capacity -- --filter components/button/lattice
npm run bench:capacity -- --filter components/button/lattice --update
npm run bench:capacity -- --threshold 1000 --samples 20 --max-count 50000
npm run bench:capacity:summary
npm run bench:capacity:publish
```

Capacity is a separate warm-runtime initial-presentation metric. It reports a
measured passing lower bound and failing upper bound around the number of fixture
roots whose median aggregate presentation time crosses the configured threshold,
which defaults to 1,000 ms. Nearest-rank p95 is reported as a diagnostic but does
not determine the boundary.

Each trial starts with an empty, settled host in a fresh browser for that target.
The timed interval clones all roots, inserts them with one fragment append,
awaits the fixture's public readiness contract, forces a geometry read, and
crosses two animation-frame boundaries. The roots remain connected until the
endpoint. Registration, template parsing, host/provider setup, and cleanup are
outside timing. This approximates browser presentation; it is not a claim about
physical display completion or JavaScript CPU time alone.

The runner projects the next count from observed timing, then uses secant
interpolation once it has a passing/failing bracket. Refinement stops at a 1%
count interval by default. Search points use three samples; the final passing
and failing points use 10. Use `--samples 20` when a more stable diagnostic p95
is worth the additional runtime. The runner reports a bracket rather than
implying an exact cutoff, preserves every raw sample and phase timing, and
reports a `capped` lower bound if `--max-count` still passes. UI5's anchored open
popup menu is reported as unsupported because many simultaneous open popups are
not comparable with inline menu capacity.

Each completed target is written immediately to
`benchmark-results/capacity/<component>/<implementation>.json`. These files
contain the full curve and raw samples, allow an interrupted run to resume, and
are revalidated as starting bounds on later runs with the same threshold. Targets
with an existing result file for the configured threshold are skipped by default;
pass `--update` to re-run them (combine with `--filter` to update a subset).
Previous `error` results are always retried. The
runner also accepts the older `benchmark-results/capacity-results.json` as
fallback history. Saved bounds are never assumed to remain valid; the search
projects outward if current measurements moved. Use `--ignore-history` to start
from `--start` instead (this also disables skipping).

Run `npm run bench:capacity:summary` to generate a compact report without curves
or raw samples at `benchmark-results/capacity-results-summary.json`. The summary
includes every individual benchmark file currently available under
`benchmark-results/capacity/`, so it can be regenerated after partial or complete
runs. Other controls are `--search-samples`, `--samples`, `--tolerance`,
`--max-count`, and the per-target `--timeout` in milliseconds. Filters are
case-sensitive substrings of names such as `components/button/lattice`. A full
default run can still take tens of minutes because endpoint validation itself
runs near the configured time threshold.

`npm run bench:capacity:publish` updates the results shown on the docs site; see
[Publishing](#publishing).

## CI

Separate GitHub Actions workflows run unit tests with coverage and benchmarks
on pushes, pull requests, and manual dispatch. Both use Node.js 22 and Chromium,
and upload their respective reports as workflow artifacts. On pushes and pull
requests the benchmark workflow runs a one-sample smoke pass of the Lattice
scenarios, then `npm run bench:compare` against the pull request's base or the
push's previous commit. The comparison currently runs with `--warn`, so
regressions annotate the run without failing it. The full benchmark suite,
including comparison libraries, runs on manual dispatch. A third workflow publishes
the docs; see [Publishing](#publishing). Generated reports,
build outputs, and dependencies are ignored by Git.
