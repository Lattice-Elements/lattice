# Changelog

All notable changes to `@lattice-elements/lattice` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - YYYY-MM-DD

Initial public release of Lattice—a fast, light-DOM web component library of 40
browser-native custom elements with a Shoelace-compatible API.

### Added

- **40 light-DOM custom elements** across four categories:
  - *Actions & Form Controls:* `ltc-button`, `ltc-button-group`, `ltc-checkbox`,
    `ltc-input`, `ltc-option`, `ltc-radio`, `ltc-radio-group`, `ltc-range`,
    `ltc-select`, `ltc-textarea`.
  - *Menus & Overlays:* `ltc-context-menu`, `ltc-dialog`, `ltc-drawer`,
    `ltc-dropdown`, `ltc-menu`, `ltc-menu-bar`, `ltc-menu-item`, `ltc-popup`,
    `ltc-tooltip`.
  - *Layout & Navigation:* `ltc-card`, `ltc-data-table`, `ltc-data-tree`,
    `ltc-data-treegrid`, `ltc-details`, `ltc-divider`, `ltc-router`,
    `ltc-split-panel`, `ltc-tab`, `ltc-tabs`, `ltc-tree`, `ltc-tree-item`,
    `ltc-view`.
  - *Feedback & Utilities:* `ltc-alert`, `ltc-badge`, `ltc-icon`,
    `ltc-progress-bar`, `ltc-shadow`, `ltc-skeleton`, `ltc-tag`,
    `ltc-visually-hidden`.
- **Tree-shakable architecture & extensibility:** Side-effect-free component
  modules with explicit recursive `register()`, reusable presenter classes,
  property and behavior mixins, component parts, icon libraries (`UrlIconLibrary`,
  `registerIconLibrary`), localization (`registerTranslation`), and keyed
  `publish`/`subscribe` coordination.
- **Themes & CSS cascade layers:** Built-in light (`lattice-light.css`) and dark
  (`lattice-dark.css`) themes plus modular token stylesheets (`--ltc-*`), scoped
  under `@layer lattice.components, lattice.states` for clean integration with
  global resets and utilities.
- **Server-side rendering support:** Automatic `:not(:defined)` layout-shift
  protection (`undefined.css`) and opt-in pre-rendered DOM adoption via
  `@lattice-elements/lattice/ssr`.
- **Tooling & metadata:** Generated TypeScript declarations (`.d.ts`), Custom
  Elements Manifest (`custom-elements.json`), Web Types (`web-types.json`),
  starter templates (`templates/`), Agent Skills (`skills/`), and
  machine-readable documentation (`llms.txt`, `llms-full.txt`).
- **Minimal supply chain:** Single runtime dependency (`@floating-ui/dom`), zero
  install scripts, and provenance-verified publishing via npm Trusted Publishing
  (OIDC).

[Unreleased]: https://github.com/Lattice-Elements/lattice/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/Lattice-Elements/lattice/releases/tag/v1.0.0
