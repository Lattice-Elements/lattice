# Lattice Component Quick Reference

All 40 custom elements exported from `@lattice-elements/lattice`.

## Actions & Form Controls

| Component | Tag | Class | Key Attributes / Slots / Events |
| --- | --- | --- | --- |
| Button | `ltc-button` | `LatticeButton` | `variant` (`solid`/`outline`/`text`/`icon`), `color`, `size`, `pill`, `caret`, `loading`, `disabled`, `type`, `href` (renders an `<a>`, with `target`/`rel`/`download`), `text`; slots: `body` (default), `prefix`, `suffix` |
| Button Group | `ltc-button-group` | `LatticeButtonGroup` | Visually joins child `ltc-button` elements |
| Checkbox | `ltc-checkbox` | `LatticeCheckbox` | `checked`, `indeterminate`, `variant="switch"`, `disabled`, `required`, `name`, `value`; slots: `body` (default), `help-text`; native `input`/`change` |
| Input | `ltc-input` | `LatticeInput` | `label`, `type`, `value`, `placeholder`, `clearable`, `variant` (`standard`/`filled`), `pill`, `size`, `disabled`, `readonly`, `required`; slots: `label`, `prefix`, `suffix`, `clear-icon`, `help-text`; events: `input`, `change`, `ltc-clear` |
| Option | `ltc-option` | `LatticeOption` | Choice inside `ltc-select`: `value`, `selected`, `disabled`, `text`; slots: `body` (default), `prefix`, `suffix` |
| Radio | `ltc-radio` | `LatticeRadio` | Choice inside `ltc-radio-group`: `value`, `checked`, `variant="button"`, `disabled`; slots: `body` (default), `prefix`, `suffix` |
| Radio Group | `ltc-radio-group` | `LatticeRadioGroup` | `label`, `name`, `value`, `required`, `disabled`; method `focus()`; slots: `body` (default), `label`, `help-text`; events: `input`, `change` |
| Range | `ltc-range` | `LatticeRange` | `label`, `min`, `max`, `step`, `value`, `disabled`; slots: `label`, `help-text`; events: `input`, `change` |
| Select | `ltc-select` | `LatticeSelect` | `label`, `value`, `placeholder`, `multiple`, `tags`, `max-options-visible`, `clearable`, `open`, `size`, `variant` (`standard`/`filled`), `pill`, `placement`; slots: `clear-icon`, `expand-icon`; accepts `ltc-option` (listbox) or `ltc-menu-item` (nested menu); method `.provision(...)`; events: `input`, `change`, `ltc-show`, `ltc-hide`, `ltc-clear` |
| Textarea | `ltc-textarea` | `LatticeTextarea` | `label`, `value`, `placeholder`, `rows`, `resize`, `disabled`, `readonly`, `required`; `.control` is native `<textarea>`; slots: `label`, `help-text`; events: `input`, `change` |

## Menus & Overlays

| Component | Tag | Class | Key Attributes / Slots / Events |
| --- | --- | --- | --- |
| Context Menu | `ltc-context-menu` | `LatticeContextMenu` | Wraps an `ltc-menu`; call `.show(event)` from a `contextmenu` listener (pointer position, or below the target from the keyboard) or `.showAt(x, y)`; `.hide()`, read-only `open`; events: `ltc-show`, `ltc-hide`, bubbles `ltc-select` |
| Dialog | `ltc-dialog` | `LatticeDialog` | `open`, `label`, `light-dismiss`, `no-header`; `data-dialog="close"` closes on click; slots: `body` (default), `label`, `header-actions`, `footer`; events: `ltc-show`, `ltc-after-show`, `ltc-hide`, `ltc-after-hide`, `ltc-request-close` |
| Drawer | `ltc-drawer` | `LatticeDrawer` | `open`, `label`, `placement` (`end`/`start`/`top`/`bottom`), `contained`, `light-dismiss`, `no-header`; `data-drawer="close"` closes on click; slots: `body` (default), `label`, `header-actions`, `footer`; events: `ltc-show`, `ltc-after-show`, `ltc-hide`, `ltc-after-hide`, `ltc-request-close` |
| Dropdown | `ltc-dropdown` | `LatticeDropdown` | `open`, `placement`, `distance`, `skidding`, `stay-open-on-select`, `disabled`; slots: `trigger`, `body` (default); events: `ltc-show`, `ltc-hide` |
| Menu | `ltc-menu` | `LatticeMenu` | Contains `ltc-menu-item` and `ltc-divider`; method `.provision(...)`; event: `ltc-select` (`{ item }`) |
| Menu Bar | `ltc-menu-bar` | `LatticeMenuBar` | `label`; contains `ltc-dropdown` menus (with an `ltc-button` trigger) and `ltc-button` actions; switches open menus on hover and with ArrowLeft/ArrowRight; method `.provision(...)`; bubbles `ltc-select` from its menus |
| Menu Item | `ltc-menu-item` | `LatticeMenuItem` | `value`, `type` (`normal`/`checkbox`/`radio`), `checked`, `disabled`, `text`; slots: `body` (default), `prefix`, `suffix`, `submenu`; method `.provision(...)` |
| Popup | `ltc-popup` | `LatticePopup` | `active`, `anchor`, `placement`, `distance`, `skidding`, `flip`, `shift`, `sync`, `arrow`; slots: `anchor`, `body` (default) |
| Tooltip | `ltc-tooltip` | `LatticeTooltip` | `content`, `placement`, `open`, `disabled`, `trigger`; slots: `body` (default, target element), `content`; events: `ltc-show`, `ltc-hide` |

## Layout & Navigation

| Component | Tag | Class | Key Attributes / Slots / Events |
| --- | --- | --- | --- |
| Card | `ltc-card` | `LatticeCard` | Slots: `media`, `header`, `body` (default), `footer`; token `--ltc-card-padding` |
| Data Table | `ltc-data-table` | `LatticeDataTable` | Virtualized table: `columns`, `items`, `sort`, `selection-mode`, `select-added`; slot: `footer`; events: `ltc-selection-change`, `ltc-sort-change`, `ltc-column-resize` |
| Data Tree | `ltc-data-tree` | `LatticeDataTree` | Virtualized tree: `items`, `selection-mode`; events: `ltc-selection-change`, `ltc-expand`, `ltc-collapse`, `ltc-load-error` |
| Data Treegrid | `ltc-data-treegrid` | `LatticeDataTreegrid` | Virtualized treegrid: `columns`, `items`, `sort`, `selection-mode`, `select-added`; slot: `footer`; events: `ltc-selection-change`, `ltc-expand`, `ltc-collapse`, `ltc-load-error`, `ltc-sort-change`, `ltc-column-resize` |
| Details | `ltc-details` | `LatticeDetails` | `open`, `summary`, `disabled`; slots: `summary`, `body` (default), `expand-icon`, `collapse-icon`; events: `ltc-show`, `ltc-after-show`, `ltc-hide`, `ltc-after-hide` |
| Divider | `ltc-divider` | `LatticeDivider` | `vertical` |
| Router | `ltc-router` | `LatticeRouter` | `value`, `subscribe`, `transition`; displays matching child `ltc-view` |
| Split Panel | `ltc-split-panel` | `LatticeSplitPanel` | `position`, `position-in-pixels`, `vertical`, `disabled`, `primary`; slots: `start`, `end`, `divider`; event: `ltc-reposition` (`{ position, source }`) |
| Tab | `ltc-tab` | `LatticeTab` | `value`, `active`, `closable`, `disabled`, `text`; slot: `body` (default); event: `ltc-close` |
| Tabs | `ltc-tabs` | `LatticeTabs` | `value`, `publish`, `placement` (`top`/`bottom`/`start`/`end`); contains `ltc-tab`; event: `ltc-selection-change` |
| Tree | `ltc-tree` | `LatticeTree` | `selection-mode` (`single`/`multiple`/`leaf`), `publish`, `size`; slots: `expand-icon`, `collapse-icon` (shared by every item); method `.provision(...)`; event: `ltc-selection-change` (`{ selection, source }`) |
| Tree Item | `ltc-tree-item` | `LatticeTreeItem` | `value`, `expanded`, `selected`, `disabled`, `text`; slots: `expand-icon`, `collapse-icon`; getters `parentTreeItem`, `childTreeItems`; events: `ltc-expand`, `ltc-collapse` |
| View | `ltc-view` | `LatticeView` | `value`, `active`; child of `ltc-router`; a single `<template>` child is lazily cloned on first activation (`activate()`) |

## Feedback & Utilities

| Component | Tag | Class | Key Attributes / Slots / Events |
| --- | --- | --- | --- |
| Alert | `ltc-alert` | `LatticeAlert` | `open`, `color`, `closable`, `duration`, `countdown` (`rtl`/`ltr`), `text`; methods `show()`, `hide()`, `toast()`, `LatticeAlert.toast(...)`; slots: `icon`, `body` (default); events: `ltc-show`, `ltc-after-show`, `ltc-hide`, `ltc-after-hide` |
| Badge | `ltc-badge` | `LatticeBadge` | `color`, `pill`, `pulse`, `text` |
| Icon | `ltc-icon` | `LatticeIcon` | `name`, `library` (default `'default'`), `src` |
| Progress Bar | `ltc-progress-bar` | `LatticeProgressBar` | `value` (0–100), `indeterminate`, `color`, `variant` (`bar`/`ring`); tokens: `--ltc-progress-bar-height`, `--ltc-progress-bar-indicator-color`, `--ltc-progress-bar-track-color`, `--ltc-progress-bar-label-color`, ring `--ltc-progress-bar-size`, `--ltc-progress-bar-track-width` |
| Shadow | `ltc-shadow` | `LatticeShadow` | Projects a child `<template>` into an isolated Shadow DOM root |
| Skeleton | `ltc-skeleton` | `LatticeSkeleton` | `effect` (`none`/`pulse`/`sheen`); shape with plain `width`/`height`/`border-radius`; tokens `--ltc-skeleton-color`, `--ltc-skeleton-sheen-color` |
| Tag | `ltc-tag` | `LatticeTag` | `color`, `size`, `pill`, `removable`, `text`; event: `ltc-remove` |
| Visually Hidden | `ltc-visually-hidden` | `LatticeVisuallyHidden` | Keeps content accessible to screen readers; becomes visible when focused |
