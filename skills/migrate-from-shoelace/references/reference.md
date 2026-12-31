# Shoelace to Lattice Quick Reference

Compact lookup tables for the `migrate-from-shoelace` skill.

## 1. Tag Mapping

| Shoelace tag | Lattice equivalent | Key API differences |
| --- | --- | --- |
| `sl-alert` | `ltc-alert` | `variant` → `color`; adds `LatticeAlert.toast(message, options)`. |
| `sl-badge` | `ltc-badge` | `variant` → `color`. |
| `sl-button` | `ltc-button` | Splits `variant` (`solid\|outline\|text\|icon`) + `color`; `href` renders an inner `<a>`; for `target`/`rel`/`download`, write the `<a>` (or a `<button>`) as a direct child and it becomes the control; no `circle`; forwards `aria-label`/`aria-describedby`/`aria-expanded`/`aria-haspopup`; for `formaction`/`formmethod`/`formnovalidate`/etc., write the `<button>`; validity methods live on `.control`. |
| `sl-icon-button` | `ltc-button variant="icon"` | Wrap `<ltc-icon name="...">` inside; set `aria-label` on button. |
| `sl-button-group` | `ltc-button-group` | 1:1. |
| `sl-card` | `ltc-card` | `slot="image"` → `data-slot="media"`; adds `size`, `variant`; `--ltc-card-padding`. |
| `sl-checkbox` | `ltc-checkbox` | Native `input`/`change`; adds `default-checked`. |
| `sl-switch` | `ltc-checkbox variant="switch"` | Consolidated; sets `role="switch"` on native input. |
| `sl-details` | `ltc-details` | Wraps native `<details>`; adds `name` for accordions. |
| `sl-dialog` | `ltc-dialog` | Wraps native `<dialog>`; backdrop dismiss opt-in via `light-dismiss`; native `autofocus` instead of `sl-initial-focus`. |
| `sl-divider` | `ltc-divider` | 1:1 (`vertical`). |
| `sl-drawer` | `ltc-drawer` | Same `ModalPresenter` as `ltc-dialog`; opt-in `light-dismiss`. |
| `sl-dropdown` | `ltc-dropdown` | No `hoist` (top-layer Popover API); `ltc-show`/`ltc-hide` only; `sync` defaults to `min-width`. |
| `sl-icon` | `ltc-icon` | Same `name`, `library`, and `src` (`name` wins); no `label` prop (use `role="img" aria-label="..."`). |
| `sl-input` | `ltc-input` | `filled` → `variant="filled"`; native events + `ltc-clear`; adds `label-position`; `password-toggle`/`password-visible` and the password icon slots match Shoelace; for `inputmode`/`enterkeyhint`/`autocapitalize`/`autocorrect`, write the `<input>` as a direct child. |
| `sl-menu` | `ltc-menu` | Adds `provision()`; auto-closes sibling submenus; no `getAllItems`/`getCurrentItem`. |
| `sl-menu-item` | `ltc-menu-item` | Adds `type="radio"`, `provision()`, flat `<ltc-menu-item data-slot="submenu">` children. |
| `sl-option` | `ltc-option` | Adds reflected `selected` and `current`. |
| `sl-popup` | `ltc-popup` | Always top-layer (`popover="manual"`, no `strategy`); single `boundary="viewport\|scroll"`. |
| `sl-progress-bar` | `ltc-progress-bar` | Adds `color`; `--ltc-progress-bar-*` tokens. |
| `sl-progress-ring` | `ltc-progress-bar variant="ring"` | Consolidated; adds `color` and `indeterminate`; `--size`/`--track-width` → `--ltc-progress-bar-size`/`--ltc-progress-bar-track-width`. |
| `sl-radio` | `ltc-radio` | Native events; adds `variant="button"`, `pill`, `prefix`/`suffix`. |
| `sl-radio-button` | `ltc-radio variant="button"` | Consolidated. |
| `sl-radio-group` | `ltc-radio-group` | Adds group-level `disabled`; native `input`/`change`. |
| `sl-range` | `ltc-range` | Adds `size`, `label-position`, `data-slot="reference"`; native events. |
| `sl-select` | `ltc-select` | `filled` → `variant="filled"`; native `input`/`change` on host + `ltc-clear`/`ltc-show`/`ltc-hide`; `multiple tags` for chips; kebab-case `max-options-visible`; nested `MenuMode` + `provision()`. |
| `sl-skeleton` | `ltc-skeleton` | Host is the indicator: shape it with plain `width`/`height`/`border-radius`; `--ltc-skeleton-color`, `--ltc-skeleton-sheen-color`. |
| `sl-split-panel` | `ltc-split-panel` | `ltc-reposition` includes `{ source }`. |
| `sl-tab-group` + `sl-tab-panel` | `ltc-tabs` + `ltc-router` + `ltc-view` | Wired via `publish`/`subscribe` (scope repeating instances with `ltc-scope`). |
| `sl-tab` | `ltc-tab` | `panel` → `value`; no `slot="nav"`. |
| `sl-tag` | `ltc-tag` | Splits `color` + `variant`; adds `data-slot="prefix"`. |
| `sl-textarea` | `ltc-textarea` | `filled` → `variant="filled"`; native events; use `.control` (not `.input`). |
| `sl-tooltip` | `ltc-tooltip` | No `hoist`; lazy popup; `ltc-show`/`ltc-hide` only. |
| `sl-tree` | `ltc-tree` | `selection` → `selection-mode`; emits `string[]` values; adds `publish`, `size`, `provision()`. |
| `sl-tree-item` | `ltc-tree-item` | Children in `[data-slot="nodes"]`, label in `[data-slot="body"]`; adds `value`, `selectionValue`, `text`, `parentTreeItem`, `childTreeItems` (was `getChildrenItems()`); no `lazy`. |
| `sl-visually-hidden` | `ltc-visually-hidden` | 1:1. |

### No Direct Counterpart

| Shoelace | Replacement |
| --- | --- |
| `sl-spinner` | `<ltc-icon library="core" name="spinner"></ltc-icon>` |
| `sl-color-picker` | Native `<input type="color">` (Lattice color picker planned) |
| `sl-qr-code` | `<canvas role="img">` + `lean-qr` |
| `sl-format-*`, `sl-relative-time` | Native `Intl.*Format` |
| `sl-mutation-observer`, `sl-resize-observer` | Native `MutationObserver` / `ResizeObserver` |

### Web Awesome 3 Deltas
- `wa-callout` → `ltc-alert`; `wa-slider` → `ltc-range`; `wa-dropdown-item` → `ltc-menu-item`.
- `slot="start\|end"` → `data-slot="prefix\|suffix"`; `slot="hint"` → `data-slot="help-text"`.
- `appearance` + `variant` → `variant` + `color`; `--wa-*` / `wa-*` → `--ltc-*` / `ltc-*`.

---

## 2. Event & Property Mapping

| Shoelace | Lattice | Notes |
| --- | --- | --- |
| `sl-input` / `sl-change` | `input` / `change` | Native control events (`event.target` is inner `<input>`/`<textarea>`; use `closest()` for host). Exception: `ltc-select` emits on host. |
| `sl-focus` / `sl-blur` | `focus` / `blur` on `.control`, or `focusin` / `focusout` on host | Native `focus`/`blur` do not bubble. |
| `sl-clear` | `ltc-clear` | Emitted before `input` and `change`. |
| `sl-select` | `ltc-select` | Emitted on `ltc-menu-item`/`ltc-option` with `{ item }`, bubbles through `ltc-menu`. |
| `sl-show` / `sl-hide` / `sl-after-*` | `ltc-show` / `ltc-hide` (+ `ltc-after-*` on animated components only) | Popovers (`ltc-dropdown`, `ltc-select`, `ltc-tooltip`) emit `ltc-show`/`ltc-hide` only. Modals/disclosures (`ltc-dialog`, `ltc-drawer`, `ltc-alert`, `ltc-details`) emit `ltc-after-show`/`ltc-after-hide`. |
| `sl-request-close` | `ltc-request-close` | Cancelable, `{ source }`. Overlay click denied by default unless `light-dismiss`. |
| `sl-tab-show` (`{ name }`) | `ltc-selection-change` (`{ selection: string[], source }`) | Programmatic switch: `tabs.value = 'name'` (replaces `tabGroup.show('name')`). |
| `sl-selection-change` (`{ selection: SlTreeItem[] }`) | `ltc-selection-change` (`{ selection: string[], source }`) | Uses `item.selectionValue` (`item.value ?? item.getTextLabel()`). |
| `sl-expand` / `sl-collapse` | `ltc-expand` / `ltc-collapse` | No `ltc-after-expand`/`ltc-after-collapse`. |
| `sl-remove` / `sl-close` / `sl-reposition` | `ltc-remove` / `ltc-close` / `ltc-reposition` | `ltc-split-panel`'s `ltc-reposition` adds `{ source }`. |
| `el.getForm()`, `el.checkValidity()`, `textarea.input` | `el.form`, `el.checkValidity()`, `textarea.control` | Form controls expose `form` (settable to a form id), validity, and `checkValidity()` on the host; read-only `.control` on `ltc-button`, `ltc-checkbox`, `ltc-input`, `ltc-radio`, `ltc-range`, `ltc-textarea` reaches the native element. |
| `help-text="..."` attribute | `<span data-slot="help-text">...</span>` | Attribute form planned. |

---

## 3. `::part()` to Light-DOM Selectors

| Shoelace `::part()` | Lattice light-DOM selector |
| --- | --- |
| `sl-button::part(base)` | `ltc-button > button` (`ltc-button > a` with `href`) |
| `sl-button::part(label)` | **`ltc-button > button`** for box styles, OR `ltc-button > button > [data-slot="body"]` with explicit **`display: block`** (default is `display: contents`!) |
| `sl-button::part(prefix)` | `ltc-button > button > [data-slot="prefix"]` |
| `sl-icon-button::part(base)` | `ltc-button[variant="icon"] > button` |
| `sl-input::part(base)` / `::part(input)` / `::part(clear-button)` | `ltc-input > .ltc-input-box` / `> input` / `> .ltc-input-clear` |
| `sl-input::part(form-control-label)` | `ltc-input > label` |
| `sl-textarea::part(textarea)` | `ltc-textarea > textarea` |
| `sl-checkbox::part(base)` / `::part(control)` | `ltc-checkbox > label` / `ltc-checkbox > label > .ltc-checkbox-box` |
| `sl-radio-group::part(form-control-label)` / `sl-radio-button::part(button)` | `ltc-radio-group > [data-slot="label"]` / `ltc-radio[variant="button"] > label` |
| `sl-select::part(combobox)` / `::part(display-input)` / `::part(listbox)` | `ltc-select > .ltc-select-combobox` / `> .ltc-select-display` / `ltc-select > .ltc-popup > [popover] > [data-slot="body"]` |
| `sl-details::part(base)` / `::part(header)` / `::part(content)` | `ltc-details > details` / `> details > summary` / `> details > [data-slot="body"]` |
| `sl-dialog::part(panel)` / `::part(overlay)` | `ltc-dialog > dialog` / `ltc-dialog > dialog::backdrop` |
| `sl-dialog::part(header)` / `::part(body)` / `::part(footer)` | `ltc-dialog > dialog > header` / `> [data-slot="body"]` / `> [data-slot="footer"]` |
| `sl-popup::part(popup)` | `ltc-popup > [popover]` |
| `sl-menu-item::part(base)` / `::part(label)` | `ltc-menu-item` / `ltc-menu-item > [data-slot="body"]` |
| `sl-tree-item::part(expand-button)` / `::part(label)` | `ltc-tree-item > [data-slot="body"] > .ltc-icon[name="chevron-right"]` / `> [data-slot="body"]` |
| `sl-tag::part(base)` / `::part(remove-button__base)` | `ltc-tag` / `ltc-tag > [data-slot="remove"] > button` |
| `sl-split-panel::part(divider)` | `ltc-split-panel > [role="separator"]` |
| `sl-tab-group::part(tabs)` / `sl-tab::part(base)` / `sl-tab-panel::part(base)` | `ltc-tabs` / `ltc-tab` / `ltc-view` |

---

## 4. Design Tokens

- **Prefix swap (`--sl-*` → `--ltc-*`)**: `--ltc-color-*`, `--ltc-spacing-*`, `--ltc-border-radius-*`, `--ltc-font-*`, `--ltc-line-height-*`, `--ltc-letter-spacing-*`, `--ltc-transition-*`, `--ltc-shadow-*`, `--ltc-overlay-background-color`, `--ltc-focus-ring-*`, `--ltc-focus-shadow`.
- **Omitted global tokens**: `--sl-input-*` and `--sl-panel-*` do not exist. Style `.ltc-input > .ltc-input-box`, `.ltc-textarea > textarea`, and `.ltc-select > .ltc-select-combobox` directly in `@layer overrides`.
- **Component-scoped tokens**:
  - `ltc-card`: `--ltc-card-padding`, `--ltc-card-background`, `--ltc-card-border-color`, `--ltc-card-border-radius`, `--ltc-card-gap`.
  - `ltc-progress-bar`: `--ltc-progress-bar-height`, `--ltc-progress-bar-indicator-color`, `--ltc-progress-bar-track-color`, `--ltc-progress-bar-label-color`; with `variant="ring"` also `--ltc-progress-bar-size`, `--ltc-progress-bar-track-width`.
  - `ltc-skeleton`: `--ltc-skeleton-color`, `--ltc-skeleton-sheen-color`.
  - `ltc-tree`: `--ltc-tree-indent`, `--ltc-tree-indent-guide-color`, `--ltc-tree-indent-guide-width`, `--ltc-tree-indent-guide-style`, `--ltc-tree-indent-guide-offset`.
  - `ltc-icon name="spinner"`: `--ltc-icon-spinner-indicator-color`, `--ltc-icon-spinner-track-color`, `--ltc-icon-spinner-track-width`, `--ltc-icon-spinner-speed`.
  - `ltc-tooltip`: `--ltc-tooltip-max-width`, `--ltc-tooltip-show-delay`, `--ltc-tooltip-hide-delay`, `--ltc-tooltip-background`.

---

## 5. High-Leverage Patterns

### Labels
```js
// ltc-button, ltc-badge, ltc-tag, ltc-tab, ltc-menu-item, ltc-option, ltc-tree-item
button.text = 'Save'; // keeps prefix, suffix, child items, and generated elements
const label = tag.text; // instead of tag.textContent.trim()
```

### Truncated button label
```css
.toolbar-button > button > [data-slot="body"] {
    display: block;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
}
```

### Bootstrap Icons copy script
Run it from `predev` and `prebuild`, and add `/public/assets/icons/` to `.gitignore`. It deletes the target first, so keep custom SVG files elsewhere.
```js
import { cp, rm } from 'node:fs/promises';

const target = 'public/assets/icons';
await rm(target, { recursive: true, force: true });
await cp('node_modules/bootstrap-icons/icons', target, { recursive: true });
```

### `ltc-select` `MenuMode` with item icons

The closed select shows a copy of the chosen item's `data-slot="prefix"`.

```js
const select = document.createElement('ltc-select');

select.provision({
    items: options,
    render(element, option) {
        element.value = option.id ?? '';
        if (element.localName === 'ltc-menu-item' && !option.items)
            element.type = 'radio';
        element.innerHTML = `${renderIcon(option)}${option.name}`;
    },
    isDivider: option => Boolean(option.separator),
});
```

### `ltc-tree` ancestor walk and dynamic badge
```js
for (let parent = item.parentTreeItem; parent; parent = parent.parentTreeItem)
    parent.expanded = true;

// Append badge into <div data-slot="body">
const body = item.querySelector(':scope > [data-slot="body"]') ?? item;
body.append(badge);
```

### Native attributes Lattice doesn't forward
Write the native control as a direct child; it becomes the component's control and its own attributes win.
```html
<ltc-input label="Country"><input list="countries" autocomplete="country-name"></ltc-input>
<ltc-checkbox><input type="checkbox" name="terms" form="signup">I agree</ltc-checkbox>
<ltc-details><details name="faq"><summary>Shipping</summary>Ships in two days.</details></ltc-details>
```
Works for `ltc-button` (`a` or `button`), `ltc-input`, `ltc-textarea`, `ltc-checkbox`, `ltc-radio`, `ltc-range`, and `ltc-details`.

### Button-styled link
```html
<ltc-button href="/settings">Settings</ltc-button>

<!-- Any other link attribute: write the link; ltc-button adopts it -->
<ltc-button><a href="/report.csv" download>Export</a></ltc-button>
```
