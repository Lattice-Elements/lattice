---
name: migrate-from-shoelace
description: Migrate a web application from Shoelace 2.x (or Web Awesome 3.x) to Lattice light-DOM web components. Use when converting sl-*/wa-* tags, events, themes, icons, CSS ::part() rules, or shadow-DOM test queries to Lattice, or when auditing and fixing post-migration Lattice regressions.
---

# Migrate from Shoelace to Lattice

Execute this playbook in order. Lattice renders in **light DOM** with CSS cascade layers (`@layer lattice.components, lattice.states;`) and no `MutationObserver`. Most migration regressions come from CSS cascade collisions, shadow-DOM assumptions in JS/tests, or post-build DOM wipes — not from tag renames.

Consult [references/reference.md](references/reference.md) for the full tag, event, `::part()`, token, and code-pattern lookup tables.

---

## Phase 1 — Baseline & Inventory

Before changing application code:

1. **Record a clean baseline**:
   - Run the project's build, unit tests, E2E/smoke tests, and linter. Record exact pass/fail counts and any pre-existing failures.
   - If the project tracks bundle size or startup benchmarks, record baseline numbers.
2. **Capture visual baseline screenshots**:
   - Screenshot representative views (main workspace, forms/dialogs, menus/dropdowns, trees/tabs, settings) in **both dark and light themes**. Save them outside the repo (or in a gitignored temp directory) for Phase 6 comparison.
3. **Inventory Shoelace footprint**:
   ```bash
   rg -n '\bsl-[a-z]' src/
   rg -n '--sl-|sl-theme-|data-shoelace|@shoelace-style' .
   rg -n '::part\(|exportparts|\.shadowRoot|updateComplete' src/
   ```
   Also check build scripts, HTML shells, `.gitignore`, service-worker precache lists, third-party license manifests, and `*.d.ts` files for Shoelace paths and icon assets.

---

## Phase 2 — CSS `@layer` Setup & Broad Selector Audit

Do this **before** swapping component tags. Lattice injects component styles into:

```css
@layer lattice.components, lattice.states;
```

In CSS Cascade Layers, **any unlayered rule beats every layered rule regardless of specificity**:
- Unlayered `.heading div { display: flex; }` beats `.ltc-tooltip > [role="tooltip"] { display: none; }` → hidden tooltip text renders inline.
- Unlayered `ltc-view { display: flex; }` beats `.ltc-view { display: none; }` → inactive router views stay visible.
- Unlayered `display` on any host beats `@layer lattice.states`'s `.ltc-<slug>[hidden] { display: none; }` → `[hidden]` breaks.

**Action:**
1. Declare the layer order at the very top of the main CSS entry point (before all imports/rules):
   ```css
   @layer app, lattice.components, lattice.states, overrides;
   ```
   - Load this declaration before the first component connects. Keep `overrides` top-level: `app.overrides` is a sublayer of `app` and stays below Lattice.
   - Place normal app styles in `@layer app`.
   - Place intentional component tweaks (field surfaces, custom widths, active view layouts) in `@layer overrides`.
   - Whenever an override in `@layer overrides` sets `display` on a Lattice host, guard it with `:not([hidden])` (and `[active]` on `ltc-view`).
2. **If the app cannot adopt `@layer` immediately**, audit and tighten broad descendant selectors first:
   ```bash
   rg -n --glob '*.css' '\s(div|button|label|span|input|summary|\[role=)' src/
   ```
   Replace loose descendant selectors targeting those elements with direct-child (`>`) combinators or explicit app classes so they cannot reach inside light-DOM components.

---

## Phase 3 — Dependency, Registration, Theme & Icon Swap

1. **Install Lattice**: `npm install @lattice-elements/lattice` (only runtime dependency: `@floating-ui/dom`).
2. **Create an explicit registration module** (importing a Lattice module never self-registers; `register()` resolves `static dependencies` recursively):
   ```js
   import { LatticeButton, LatticeInput, /* ... */ register, registerIconLibrary, UrlIconLibrary } from '@lattice-elements/lattice';

   registerIconLibrary('default', new UrlIconLibrary(name => `/assets/icons/${name}.svg`));
   register(LatticeButton, LatticeInput /* ... */);
   ```
   - Convert `<sl-icon src="...">` to `<ltc-icon src="...">`; `name` wins when both are set. The file must be served as `image/svg+xml`.
   - Replace `<sl-icon label="...">` with `role="img" aria-label="..."` (or `aria-label` on the enclosing button).
3. **Swap theme stylesheets and classes**:
   - Replace `@shoelace-style/shoelace/dist/themes/*.css` with `@lattice-elements/lattice/theme/lattice-light.css` and `@lattice-elements/lattice/theme/lattice-dark.css`.
   - Rename `sl-theme-light` / `sl-theme-dark` (on `<html>` or `<body>`, plus test shells and theme-toggle JS) to `ltc-theme-light` / `ltc-theme-dark`.
   - Rename core tokens `--sl-*` → `--ltc-*`.
   - Replace global `--sl-input-*` and `--sl-panel-*` overrides (omitted by Lattice) with scoped light-DOM rules in `@layer overrides` targeting `.ltc-input > .ltc-input-box`, `.ltc-textarea > textarea`, `.ltc-select > .ltc-select-combobox`.
4. **Plan icon & asset migration** (needed once `@shoelace-style/shoelace` is removed):
   - Install `bootstrap-icons` as a dev dependency and copy `node_modules/bootstrap-icons/icons` to the folder the `default` library reads from, before every dev and production build. Add that folder to `.gitignore`. See the script in [references/reference.md](references/reference.md).
   - Remove `data-shoelace` attributes from HTML shells.
   - Update `.gitignore`, service-worker precache paths, third-party notice scripts, and delete `shoelace.d.ts`; Lattice ships its own type declarations.

---

## Phase 4 — Component, Event, CSS & Test Migration

Because `sl-*` and `ltc-*` do not collide, you can migrate incrementally or in one pass. Follow this dependency order:

1. **Shared form-field wrappers** (highest leverage — covers most forms in one step).
2. **High-leverage simplifications**:
   - Replace hand-rolled nested-menu dropdowns with `ltc-select` `MenuMode` + `.provision(...)`.
   - Simplify dialog wrappers: drop `await el.updateComplete`, drop overlay-deny `sl-request-close` listeners (denied by default unless `light-dismiss`), drop focus-restoration sleeps.
   - Delete Shoelace sibling-submenu closing workarounds (`MenuPresenter` closes sibling submenus automatically).
3. **Navigation shells**:
   - `sl-tab-group`/`sl-tab`/`sl-tab-panel` → `ltc-tabs` (`publish`) + `ltc-router` (`subscribe`) + `ltc-view` (use `ltc-scope` on repeating templates).
   - `sl-tree`/`sl-tree-item` → `ltc-tree` (`selection-mode`, value-based `ltc-selection-change`) + `ltc-tree-item`.
4. **Buttons, icons, tooltips, alerts, badges, tags, details, cards, progress bars, and rare controls** (see [references/reference.md](references/reference.md) for exact mappings and replacements for `sl-spinner`, `sl-color-picker`, `sl-qr-code`).
5. **CSS `::part()` rules and test `.shadowRoot` queries** → direct light-DOM selectors.

### Non-Negotiable Light-DOM Rules (Check Every Edit Against These)

1. **`slot="..."` → `data-slot="..."`** everywhere on Lattice children.
2. **Never overwrite `.textContent`, `.innerHTML`, or call `.replaceChildren()` on an already-built `ltc-*` host**:
   - Populate children *before* connecting to the DOM.
   - After build, set `.text` on `ltc-button`, `ltc-badge`, `ltc-tag`, `ltc-tab`, `ltc-menu-item`, `ltc-option`, and `ltc-tree-item`, or update `[data-slot="body"]` on `ltc-alert`.
   - Use `.provision(...)` to replace items in `ltc-select`, `ltc-menu`, `ltc-menu-item`, and `ltc-tree`.
   - For late-arriving slotted children (e.g., async suffix button on `ltc-input`), append into `:scope > .ltc-input-box` or pre-render a `hidden` placeholder before build.
3. **`event.target` and `document.activeElement` resolve to inner native controls** (`<button>`, `<input>`, `<textarea>`), not the host:
   - Read host attributes/dataset via `event.target.closest('ltc-checkbox')`.
   - Check focus with `host.contains(document.activeElement)` (never `document.activeElement === host`).
   - Native `focus` and `blur` do **not** bubble: bind `blur` on `host.control` or listen for `focusin`/`focusout` on the host/ancestor. (Exception: `ltc-select` dispatches `input`/`change` directly on the host.)
4. **`sl-button::part(label)` cannot simply become `ltc-button > button > [data-slot="body"]`**:
   - Lattice sets `display: contents;` on `ltc-button > button > [data-slot="body"]`, so box-model styles (`padding`, `flex`, `width`, `overflow`, `text-overflow`, `white-space`) on it are silently ignored.
   - Move box styles to `ltc-button > button`, OR explicitly set `display: block;` on `> [data-slot="body"]`. To truncate, add `min-width: 0; overflow: hidden; text-overflow: ellipsis;`.
5. **Query scoping traps**:
   - `sl-icon-button` → `ltc-button[variant="icon"]`: `querySelectorAll('ltc-button')` now matches icon buttons too — narrow with `ltc-button:not([variant="icon"])`.
   - `ltc-dialog` renders `<ltc-button variant="icon" data-slot="close">` in `<header>`: scope footer button queries to `[data-slot="footer"] ltc-button`.
   - Replace `.textContent.trim()` label reads with `.text` (e.g. `tag.text`, `treeItem.text`): `textContent` includes slotted content and nested items.
6. **Synchronous `<ltc-tabs>` / `<ltc-view>` activation**:
   - Setting `tabs.value` toggles `active` and emits `ltc-selection-change` synchronously (no async Lit `updateComplete` tick). Check lazy-loaded views and tests for stale panel assumptions.
7. **`ltc-tree` DOM & API**:
   - `selection` → `selection-mode` / `selectionMode`; indentation token is `--ltc-tree-indent`.
   - `ltc-selection-change` emits `{ selection: string[], source }` (`item.selectionValue`), not DOM elements.
   - Child items live inside `<div data-slot="nodes" role="group">`: `item.parentElement` is NOT the parent `ltc-tree-item` (use `item.parentTreeItem` and `item.childTreeItems`, which replaces `getChildrenItems()`), and `:has(> ltc-tree-item)` fails (use `:has(> [data-slot="nodes"] > ltc-tree-item)` or `[aria-expanded]`).
   - Non-tree children live inside `<div data-slot="body">` (use `item.text` and append badges into `:scope > [data-slot="body"]`).
8. **Control & token gotchas**:
   - Use **`ltc-textarea.control`** (not `.input`).
   - `ltc-card`: `data-slot="media"` (not `image`), `--ltc-card-padding`.
   - `ltc-progress-bar`: `--ltc-progress-bar-height`, `--ltc-progress-bar-indicator-color`, `--ltc-progress-bar-track-color`, `--ltc-progress-bar-label-color`.
   - `ltc-select`: add `tags` with `multiple` for chips; use kebab-case `max-options-visible`. In `MenuMode`, a single select shows `Parent / Child` preceded by a copy of the chosen item's `data-slot="prefix"`, unless the select has its own prefix. Remove hand-written icon syncing.
   - Non-animated popovers (`ltc-dropdown`, `ltc-select`, `ltc-tooltip`) emit `ltc-show`/`ltc-hide` only (no `ltc-after-*`); keep `ltc-after-show`/`ltc-after-hide` for `ltc-dialog`, `ltc-drawer`, `ltc-alert`, `ltc-details`.

---

## Phase 5 — Post-Migration Static Grep Audits

Run all checks below and resolve every unintended match before finishing:

```bash
# 1. Leftover Shoelace tags, events, classes, tokens, or package references (expect 0)
rg -n '\bsl-[a-z]|--sl-|data-shoelace|@shoelace-style|shoelace\.d\.ts' . --glob '!node_modules/**' --glob '!package-lock.json'

# 2. Leftover shadow-DOM selectors, properties, lifecycle waits, or HTML slot attributes (expect 0 on Lattice components)
rg -n '::part\(|exportparts|\.shadowRoot|updateComplete|\bslot="' src/

# 3. Post-build DOM wipes on upgraded hosts (audit every hit on an ltc-* element)
rg -n '\.(textContent|innerHTML)\s*=|\.replaceChildren\(' src/

# 4. Box-model styles on display:contents button body slots (verify display override or move to > button)
rg -n --glob '*.css' 'ltc-button[^\{]*\[data-slot="body"\]' src/

# 5. Unscoped button/dialog queries and legacy textarea.input references (audit every hit)
rg -n "querySelector(All)?\(['\"]ltc-button['\"]\)|\.input\b" src/

# 6. Direct-child tree assumptions that break on [data-slot="nodes"] (expect 0)
rg -n ':has\(>\s*ltc-tree-item\)|parentElement\.tagName|SL-TREE-ITEM' src/
```

Note: Ignore `.shadowRoot` hits belonging to the application's *own* shadow-DOM custom elements unrelated to Shoelace.

---

## Phase 6 — Early Visual Screenshot Parity Check

Run this **as soon as core themes, layers, and primary views compile** — do not wait until every test file is updated:

1. Build and launch the app.
2. Capture screenshots of the same representative views from Phase 1 in **both dark and light themes**.
3. Visually compare against the Phase 1 baseline, specifically checking:
   - Hidden tooltip content (`[role="tooltip"]`) or inactive `ltc-view` panels leaking into layout.
   - Truncated or mis-padded buttons (`display: contents` on `[data-slot="body"]`).
   - Missing icons (broken `UrlIconLibrary` path, an `src` not served as `image/svg+xml`, or missing `bootstrap-icons` copy).
   - Field borders/backgrounds in custom themes (`--sl-input-*` replacements).
   - Multi-select chips (`multiple tags`), `MenuMode` trigger prefix icons, card padding (`--ltc-card-padding`), and progress bar heights/colors (`--ltc-progress-bar-*`).
   - Tree indentation (`--ltc-tree-indent`) and expand chevrons.
4. Fix all visual regressions before finalizing tests.

---

## Phase 7 — Final Cleanup & Verification

1. Uninstall `@shoelace-style/shoelace` (`npm uninstall @shoelace-style/shoelace`) and verify the lockfile and license notices are updated.
2. Run the full build, unit test suite, E2E/smoke test suite, and linter.
3. Compare test results against the Phase 1 baseline — zero new failures, zero lint warnings.
4. Report any intentional behavioral changes (such as `ltc-dialog` denying backdrop dismiss unless `light-dismiss` is set) and verification results clearly.
