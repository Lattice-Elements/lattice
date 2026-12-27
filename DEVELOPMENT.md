# Developing Lattice

## Setup

Requires Node.js 22 or newer. Install dependencies, Playwright browsers, and build the package:

```sh
npm ci
npm run test:install
npm run build
```

On Linux machines missing browser libraries, run `npx playwright install --with-deps chromium firefox webkit`. On non-Ubuntu Linux distributions where WebKit lacks host libraries, pass `--docker` to run inside the matching Playwright Docker image (for example, `npm run test:webkit -- --docker`).

## Project layout

- `src/components/<slug>/` — Component element (`Lattice<Name>.js`), presenter (`<Name>Presenter.js`), and styles (`<name>.css`). Elements are exported from `src/components.js` and presenters from `src/presenters.js`.
- `src/core/`, `src/mixins/`, `src/theme/` — Shared runtime, property/behavior mixins, and CSS theme tokens.
- `test/` — Jasmine specs (`test/**/*.spec.js`) run in headless Playwright against real DOM, plus consumer type tests (`test/types/consumer.ts`).
- `docs/` — Static documentation site (`docs/_pages/` for guides, `docs/_examples/<slug>/` for component YAML examples, `docs/_layout.html` for the shell).
- `bench/` — Lifecycle, regression, and capacity benchmarks (see [`bench/README.md`](bench/README.md)).
- `tasks/` — Build, test, docs, and benchmark runners.

## Linting and tests

```sh
npm run lint
npm test
npm run test:firefox
npm run test:webkit
npm run test:browsers
npm run test:coverage
```

`npm test` discovers `test/**/*.spec.js`, bundles imports with esbuild, and runs Jasmine in headless Chromium (pass `--browser chromium|firefox|webkit|all` to target specific browsers). Specs run in randomized order with access to the real DOM; clean up fixtures in `afterEach`. Coverage reports are written to `coverage/`.

## Documentation site

Build and serve the docs locally with automatic rebuilds on source or docs changes:

```sh
npm run dev:docs
```

Open `http://127.0.0.1:8081` (or pass `-- --port 8000`). To regenerate and verify the site against every page and live example in Chromium:

```sh
npm run build:docs
npm run test:docs
```

## Build and package checks

`npm run build` emits ESM, bundle, CSS, and TypeScript declarations generated from component doc blocks and `src/*.d.ts` (failing if a doc block does not match its component). Before opening a PR that touches exports, types, or the build, run:

```sh
npm run build
npm run validate:package
npm run test:types
npm run test:package
```

## Benchmarks

Comparison libraries live in `bench/package.json` and are installed separately:

```sh
npm run bench:install           # Optional: required only to run comparison libraries
npm run bench                   # Lifecycle benchmarks (settled latency & batched throughput)
npm run bench:compare           # Compare working tree against HEAD (or --base <ref>)
npm run bench:capacity          # Warm-runtime presentation capacity benchmarks
```

See [`bench/README.md`](bench/README.md) for scenario authoring, CLI options, regression comparison, and publishing capacity results, and [`docs/_pages/capacity-methodology.html`](docs/_pages/capacity-methodology.html) for the capacity benchmark methodology.

## CI

GitHub Actions runs unit tests with coverage and a Lattice regression comparison (`npm run bench:compare -- --warn`) on every push and pull request. The full cross-library benchmark suite runs on manual dispatch, and the docs workflow builds, tests, and deploys GitHub Pages on pushes to `main`/`master`.
