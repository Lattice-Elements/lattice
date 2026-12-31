# Contributing to Lattice

Thank you for your interest in contributing to Lattice.

## Before You Start

- **Questions and usage help:** Please ask in
  [GitHub Discussions](https://github.com/Lattice-Elements/lattice/discussions)
  rather than opening an issue.
- **New components or core features:** Read
  [Scope & Non-Goals](https://lattice-elements.github.io/lattice/scope-and-non-goals)
  and [Support & Policies](https://lattice-elements.github.io/lattice/policies)
  first, and open an issue or discussion before starting large changes so we can
  align on API design and performance tradeoffs.
- **Security vulnerabilities:** Report vulnerabilities privately through
  GitHub Private Vulnerability Reporting—see [`SECURITY.md`](SECURITY.md).
- **Community standards:** All participation is governed by the
  [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

## Development Setup and Conventions

- Read [`DEVELOPMENT.md`](DEVELOPMENT.md) for local setup (Node.js 22+,
  Playwright browsers), running the test suite across browsers, serving the
  documentation site, and running benchmarks.
- Read [`AGENTS.md`](AGENTS.md) for codebase architecture, control-flow and
  component conventions, JSDoc rules, and [`CSS-PERFORMANCE.md`](CSS-PERFORMANCE.md)
  for CSS selector guidelines. These standards apply to both human and
  AI-assisted contributions.

## Pull Request Expectations

Keep pull requests focused on one change and describe the motivation and any
behavior or API changes in the PR description.

Before marking a PR ready for review:

1. **Linting:** Run `npm run lint` (ESLint and Stylelint). It must exit cleanly
   with zero warnings. Do not add `eslint-disable` comments or relax rules to
   pass; Stylelint disables are allowed only where `CSS-PERFORMANCE.md`
   documents an exception.
2. **Tests:** Run `npm test` and confirm all tests pass without introducing new
   failures. Add or update specs in `test/components/<slug>.spec.js` covering
   public attributes/properties, pre-upgrade replay, disconnect/reconnect
   behavior, events, and WAI-ARIA state. CI also runs the suite on Chromium,
   Firefox, and WebKit (`npm run test:browsers`) as well as `npm run test:templates`.
3. **Component docs and visual review:** When changing component APIs, docs
   examples, or CSS:
   - Keep component JSDoc blocks accurate (`npm run build` validates doc blocks
     against the component and generates TypeScript declarations from them).
   - Run `npm run build:docs` and `npm run test:docs`.
   - Run `npm run review:docs -- <slug>` and inspect every contact sheet in
     `build/docs-review/<slug>/` at 1920×1080 to verify each example
     demonstrates its feature and controls remain reachable.
   - If you add or remove a component or publish benchmark results, run
     `npm run fix:counts` so written counts stay in sync (`npm run test:counts`).
4. **Exports, types, and build:** When changing package exports, entry points,
   or build scripts, run:
   ```sh
   npm run build
   npm run validate:package
   npm run test:types
   npm run test:package
   ```
5. **Performance:** Treat constructors, `build()`, and watchers as hot paths.
   CI runs `npm run bench:compare -- --warn` on pull requests; run it locally
   for changes that affect rendering or lifecycle work.

## AI-Assisted Contributions

AI coding tools are welcome. Point your tool at [`AGENTS.md`](AGENTS.md) so it
follows the repository's rules, review every line of the diff yourself, and run
the verification commands above before opening a pull request.
