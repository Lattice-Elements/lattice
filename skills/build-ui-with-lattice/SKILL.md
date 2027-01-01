---
name: build-ui-with-lattice
description: Build web application interfaces with Lattice (@lattice-elements/lattice) light-DOM custom elements. Use when creating pages, forms, dialogs, menus, navigation, or styling with Lattice components, or when setting up registration, themes, CSS layers, data-slot markup, icon libraries, and framework bindings.
---

# Build UI with Lattice

Lattice (`@lattice-elements/lattice`) is a library of 39 light-DOM custom elements with a Shoelace-compatible API and `@floating-ui/dom` as its only runtime dependency. Because Lattice uses **light DOM**, **CSS cascade layers**, and **explicit registration**, follow these conventions carefully to avoid the most common pitfalls.

Consult [references/components.md](references/components.md) for the quick-reference catalog of all 39 components, their tags, class names, slots, and events.

---

## 1. Install and Register Explicitly

Importing a Lattice component module has **no side effects** so unused components tree-shake out. Custom elements will not upgrade until registered.

1. Register an icon library **first** (if using `<ltc-icon>`), then call `register(...)` once at app startup:

```js
import '@lattice-elements/lattice/theme/lattice-dark.css';
import {
    LatticeButton,
    LatticeDialog,
    LatticeInput,
    LatticeSelect,
    register,
    registerIconLibrary,
    UrlIconLibrary,
} from '@lattice-elements/lattice';

registerIconLibrary('default', new UrlIconLibrary(name => `/assets/icons/${name}.svg`));
register(LatticeButton, LatticeDialog, LatticeInput, LatticeSelect);
```

- `register()` resolves `static dependencies` recursively (for example, registering `LatticeSelect` automatically registers `LatticeIcon`, `LatticePopup`, and `LatticeTag`).
- To register all 39 components at once (prototypes, static pages, or non-bundled apps), import `@lattice-elements/lattice/all` or include `@lattice-elements/lattice/lattice.min.js`.

---

## 2. Load a Theme Stylesheet AND Apply the Theme Class

Importing a theme stylesheet alone does **not** activate theme tokens — tokens are scoped to `.ltc-theme-dark` and `.ltc-theme-light`.

1. Import `@lattice-elements/lattice/theme/lattice-dark.css` and/or `@lattice-elements/lattice/theme/lattice-light.css`.
2. Add the matching class to `<html>` (or `<body>`, or a themed subtree):

```html
<html lang="en" class="ltc-theme-dark">
```

- Switch themes by toggling `ltc-theme-dark` and `ltc-theme-light`.
- Customize the palette by overriding `--ltc-*` custom properties on the theme class:

```css
.ltc-theme-dark {
    --ltc-color-primary-600: mediumseagreen;
}
```

---

## 3. Use `data-slot`, Not `slot`

Lattice renders in **light DOM** (no Shadow DOM outside `<ltc-shadow>`). Named slots use the `data-slot` attribute — **never** the HTML `slot` attribute.

```html
<ltc-input label="Search" placeholder="Filter items" clearable>
    <ltc-icon data-slot="prefix" name="search"></ltc-icon>
    <span data-slot="help-text">Press / to focus.</span>
</ltc-input>

<ltc-dropdown>
    <ltc-button data-slot="trigger" caret>Actions</ltc-button>
    <ltc-menu>
        <ltc-menu-item value="edit">
            <ltc-icon data-slot="prefix" name="pencil"></ltc-icon>
            Edit
        </ltc-menu-item>
        <ltc-menu-item value="delete">
            <ltc-icon data-slot="prefix" name="trash"></ltc-icon>
            Delete
        </ltc-menu-item>
    </ltc-menu>
</ltc-dropdown>
```

Common slot names across Lattice:
- `prefix`, `suffix`: icons or adornments on buttons, inputs, selects, menu items, options, tabs, tree items.
- `trigger`: activating button inside `ltc-dropdown`.
- `label`, `help-text`: rich form field labels and help text (`ltc-input`, `ltc-textarea`, `ltc-select`, `ltc-range`, `ltc-radio-group`).
- `header`, `header-actions`, `footer`: chrome on `ltc-dialog`, `ltc-drawer`, `ltc-card`.
- `media`: hero image/media on `ltc-card` (not `image`).
- `icon`: leading icon on `ltc-alert`.
- `summary`: clickable header on `ltc-details`.
- `start`, `end`, `divider`: panels and handle on `ltc-split-panel`.

---

## 4. Configure Icon Libraries Before `register()`

Call `registerIconLibrary('default', ...)` **before** calling `register(...)`. Registering `ltc-icon` (directly, or as a dependency of components like `ltc-select`, `ltc-dialog`, and `ltc-input`) renders every icon already in the page immediately, so an icon whose library is missing emits `ltc-error` and stays empty until the library is registered, then loads.

```js
import { registerIconLibrary, UrlIconLibrary } from '@lattice-elements/lattice';

registerIconLibrary('default', new UrlIconLibrary(name => `/assets/icons/${name}.svg`));
```

- **MIME type requirement**: `UrlIconLibrary` and `<ltc-icon src="...">` require the server to respond with `Content-Type: image/svg+xml`.
- **`core` library**: Lattice registers a built-in `'core'` library for internal component chrome (chevrons, carets, close buttons, checkmarks). Do not overwrite `'core'` unless intentionally replacing built-in UI chrome.
- **Named libraries**: Register additional icon sets under another ID (`registerIconLibrary('brand', ...)`) and select them with `<ltc-icon library="brand" name="logo">`.
- **Direct URL**: `<ltc-icon src="/path/to/icon.svg"></ltc-icon>` works without a library (`name` takes precedence if both are set).
- **Accessibility**: There is no `label` attribute on `<ltc-icon>`. Decorative icons are hidden automatically; for meaningful standalone icons, set `role="img" aria-label="..."` (or `aria-label` on an enclosing icon button: `<ltc-button variant="icon" aria-label="Settings">`).

---

## 5. Style with Light DOM and CSS `@layer`

Lattice injects component styles into two cascade layers:

```css
@layer lattice.components, lattice.states;
```

In CSS Cascade Layers, **any unlayered rule overrides every layered rule regardless of specificity**. An unlayered `ltc-view { display: flex; }` or `.header div { display: flex; }` will break `[hidden]`, inactive `ltc-view` panels, and closed `ltc-tooltip` popups.

**Declare your layer order at the very top of your main stylesheet (before imports and rules):**

```css
@layer app, lattice.components, lattice.states, overrides;

@layer app {
    /* Normal application layout and typography */
}

@layer overrides {
    /* Intentional overrides of Lattice components */
    ltc-button > button {
        text-transform: uppercase;
    }

    ltc-view[active]:not([hidden]) {
        display: flex;
    }
}
```

Key light-DOM styling rules:
- **No `::part()` or `.shadowRoot`**: target real DOM children directly (e.g., `ltc-button > button`, `.ltc-input > .ltc-input-box`, `.ltc-textarea > textarea`, `.ltc-select > .ltc-select-combobox`).
- **Guard host `display` overrides**: always include `:not([hidden])` (and `[active]` on `ltc-view`) when setting `display` on a Lattice host in `@layer overrides`.
- **`ltc-button` body uses `display: contents`**: `ltc-button > button > [data-slot="body"]` has `display: contents`, so padding, flex, width, or `text-overflow` on it are ignored. Put box-model styles on `ltc-button > button`, or explicitly set `display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis;` on `> [data-slot="body"]`.

---

## 6. Respect Post-Build DOM Lifecycle

Lattice builds its internal light-DOM structure once when a component connects. **Never overwrite `.textContent`, `.innerHTML`, or call `.replaceChildren()` on an already-connected `ltc-*` host** — that destroys the elements the component generated.

- **Before connecting**: populate children before appending the host to the document.
- **Updating text after build**: set the `.text` property on `ltc-button`, `ltc-badge`, `ltc-tag`, `ltc-tab`, `ltc-menu-item`, `ltc-option`, `ltc-tree-item`, `ltc-checkbox`, and `ltc-radio`.
- **Updating dynamic lists after build**: use `.provision({ items, render(el, item), isDivider(item) })` on `ltc-select`, `ltc-menu`, `ltc-menu-item`, and `ltc-tree`. Nested `items` arrays on `ltc-select` or `ltc-menu` build submenus lazily on first open.
- **Updating container bodies**: update the `[data-slot="body"]` child inside `ltc-alert`, `ltc-card`, or `ltc-tree-item`.
- **Reading labels**: read `.text` instead of `.textContent.trim()` so slotted icons or nested child items are not included.

---

## 7. Handle Events, Focus, and Native Controls Properly

Because controls wrap real native elements (`<button>`, `<input>`, `<textarea>`, `<dialog>`) in light DOM:

- **`event.target` is often the inner native control**: use `event.currentTarget` or `event.target.closest('ltc-input')` when reading host properties or `dataset`.
- **Focus checks**: use `host.contains(document.activeElement)` rather than `document.activeElement === host`.
- **`focus` and `blur` do not bubble**: listen for `focusin`/`focusout` on the host, or bind `focus`/`blur` on `host.control`.
- **Native form APIs**: forms submit and validate natively; access `host.control` (e.g., `input.control`, `textarea.control`, `button.control`) for native APIs like `setCustomValidity()`, `reportValidity()`, or `form`.
- **Custom events**: all Lattice custom events use the `ltc-*` prefix (`ltc-select`, `ltc-selection-change`, `ltc-show`, `ltc-hide`, `ltc-after-show`, `ltc-after-hide`, `ltc-request-close`, `ltc-clear`, `ltc-remove`, `ltc-reposition`, `ltc-expand`, `ltc-collapse`).
- **Dialogs and drawers**: `ltc-dialog` and `ltc-drawer` wrap native `<dialog>` and deny backdrop clicks by default unless `light-dismiss` is set. Any descendant with `data-dialog="close"` (or `data-drawer="close"`) closes it on click.

---

## 8. Common Composition Patterns

### Tabs + Router + Views (`publish` / `subscribe`)

Tabs and routers connect declaratively through matching `publish` and `subscribe` keys — they do not need to be siblings:

```html
<div ltc-scope>
    <ltc-tabs publish="settings" value="general">
        <ltc-tab value="general">General</ltc-tab>
        <ltc-tab value="security">Security</ltc-tab>
    </ltc-tabs>

    <ltc-router subscribe="settings">
        <ltc-view value="general">General settings…</ltc-view>
        <ltc-view value="security">Security settings…</ltc-view>
    </ltc-router>
</div>
```

Add `ltc-scope` on a shared ancestor whenever a `publish`/`subscribe` pair can appear more than once on the page.

### Frameworks (React, Vue, Svelte, Angular)

Lattice works in all frameworks without wrapper packages:
- **React 19**: pass attributes/props and `onltc-*` handlers directly; re-export `LatticeIntrinsicElements` inside `declare module 'react' { namespace JSX { interface IntrinsicElements extends LatticeIntrinsicElements {} } }`. Bind `.text` instead of reactive text children on buttons/checkboxes.
- **Vue 3**: set `isCustomElement: tag => tag.startsWith('ltc-')` in Vue compiler options; use `@ltc-*` for custom events.
- **Svelte**: use `onltc-*` (Svelte 5) or `on:ltc-*` (Svelte 4) directly.
- **Angular**: add `CUSTOM_ELEMENTS_SCHEMA` to component `schemas`.
