import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeIcon from '../icon/LatticeIcon.js';
import DataTreePresenter from './DataTreePresenter.js';

/*
 * @name Data Tree
 * @tag ltc-data-tree
 * @description Data trees display large or data-driven hierarchical items as
 * expandable, selectable rows. For trees written directly as markup, use `ltc-tree`.
 * @usage Give the tree a height so it can scroll, and pass root items to `virtualize()`
 * to render only rows near the viewport, or to `provision()` to render every visible
 * row. Rows are identified by `key(item)` (defaulting to the item itself) so expansion
 * and selection follow items through new provisions.
 * @usage Collapsing a branch deselects the rows it hides and makes the branch active if
 * it hid the active row; selecting a hidden item expands its ancestors. In multiple
 * mode, Ctrl+click toggles a row and Shift+click selects a range of visible rows; in
 * leaf mode, only leaves can be selected and choosing a branch toggles it.
 * @usage Each row is a `[role=treeitem]` holding the expand chevron, `[data-chevron]`,
 * and the label, `[data-label]`, which `renderLabel` fills. Style rows and tell their
 * parts apart in event handlers through these attributes, as with `itemFor()`.
 * @accessibility Follows the WAI-ARIA Tree View pattern. The rows are flat treeitems that
 * report their level, position, and expanded state, so screen readers describe the
 * hierarchy even for rows that are not rendered. A roving tabindex keeps the focused row
 * rendered while the tree scrolls. Supports arrow keys (RTL-aware), Home, End, Page Up,
 * Page Down, Enter, Space, typeahead, and in multiple mode Shift to extend and Ctrl+A.
 * Give the tree an accessible name with `aria-label`.
 *
 * @prop {string} [selection-mode=single] - Which rows can be selected.
 * @values selection-mode: single, multiple, leaf, none
 * @prop {string|null} ariaLabel - Names the tree.
 * @prop {unknown[]} items - The root items, read-only.
 * @prop {unknown[]} selection - The keys of the selected items in tree order, read-only.
 * With the default key, these are the items. Only visible rows can be selected.
 * @prop {unknown[]} selectedItems - The selected items in tree order, read-only.
 * @prop {unknown|null} activeItem - The item of the focused row, read-only.
 *
 * @method provision<Item>(provision: DataTreeProvision<Item>): void - Renders every
 * visible row: `{ items, key, children, hasChildren, label, expanded, renderLabel, render
 * }`. Children default to the item's `items` property and may be any iterable. With
 * `hasChildren(item)`, children load only when their branch first expands, and a branch
 * whose children turn out empty becomes a leaf. Selecting, revealing, or expanding an
 * item that has not loaded yet loads branches until it is found. Labels default to the
 * item's `label` property and also drive typeahead. `expanded(item)` decides whether a
 * branch starts expanded the first time its key appears. The label and row renderers run
 * whenever a row shows an item, so they must reset what they set. Children may also
 * arrive in a promise: the branch shows a spinner while they load, and if the promise
 * rejects the branch collapses, so expanding it again retries. Pass the has-children
 * callback with asynchronous children, or every branch starts loading at once; searches
 * for items then cover only branches that have loaded.
 * @method virtualize<Item>(provision: DataTreeProvision<Item>): void - Renders only the
 * rows near the visible area, reusing row elements as the tree scrolls. Accepts the
 * provision fields plus `itemSize`, the row height in pixels, which is otherwise
 * measured, and `overscan`, the number of extra rows rendered on each side (default 8).
 * Calling it again keeps the scroll position, expansion, and surviving selection.
 * @method refresh(): void - Renders the rows in view again, for when the items or the
 * state your renderers read changed without a new provision. Expansion, selection, and
 * the scroll position stay as they are.
 * @method select(items: readonly unknown[], options?: { active?: unknown; source?:
 * SelectionSource }): void - Selects the given items and makes `active`, by default the
 * last one, the active row, expanding its ancestors.
 * @method moveActive(step: number, options?: { extend?: boolean; source?: SelectionSource
 * }): void - Moves the active row by `step` visible rows without selecting it, or with
 * `extend` in multiple mode selects the range from the anchor. Focus moves only if a row
 * had it.
 * @method expand(item: unknown): void - Expands the item's branch.
 * @method collapse(item: unknown): void - Collapses the item's branch.
 * @method expandAll(): void - Expands every branch. Branches whose children load
 * asynchronously expand once loaded, without expanding their own branches.
 * @method collapseAll(): void - Collapses every branch.
 * @method isExpanded(item: unknown): boolean - Returns whether the item's branch is
 * expanded.
 * @method scrollToItem(item: unknown, options?: { align?: 'nearest' | 'start' | 'center'
 * | 'end' }): void - Expands the item's ancestors and scrolls its row into view.
 * @method itemFor(node: Node): unknown - Returns the item of the row containing `node`,
 * or null.
 * @method focus(options?: FocusOptions): void - Focuses the active row, or the first row.
 * @event {{ selection: unknown[], active: unknown, source: 'pointer' | 'keyboard' | 'api'
 * }} ltc-selection-change - Emitted when the selection or the active row changes,
 * including when a provision removes them. `active` is the active row's key or null.
 * @event {{ items: unknown[], source: 'pointer' | 'keyboard' | 'api' }} ltc-expand -
 * Emitted when branches expand. `items` holds every branch that expanded, such as all of
 * them after `expandAll()`.
 * @event {{ item: unknown, error: unknown }} ltc-load-error - Emitted when a branch's
 * children fail to load. The branch collapses, and expanding it again retries.
 * @event {{ items: unknown[], source: 'pointer' | 'keyboard' | 'api' }} ltc-collapse -
 * Emitted when branches collapse.
 */
class LatticeDataTree extends LatticeComponent.present(DataTreePresenter) {
    static defaultTagName = 'ltc-data-tree';
    static dependencies = [LatticeIcon];
}

export default LatticeDataTree;
