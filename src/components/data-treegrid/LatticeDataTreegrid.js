import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeIcon from '../icon/LatticeIcon.js';
import DataTreegridPresenter from './DataTreegridPresenter.js';

/*
 * @name Data Treegrid
 * @tag ltc-data-treegrid
 * @description Data treegrids display hierarchical items as expandable rows of
 * sortable, resizable columns. They combine the data table's columns and sorting with
 * the data tree's hierarchy.
 * @usage Set `columns`, give the treegrid a height so it can scroll, and pass root
 * items to `virtualize()` to render only rows near the viewport, or to `provision()` to
 * render every visible row. The first column holds the indent and expand chevron, and
 * sorting orders each branch's children among themselves.
 * @usage Rows are identified by `key(item)` (defaulting to the item itself) so
 * expansion and selection follow items through sorting and new provisions. Collapsing a
 * branch deselects the rows it hides and makes the branch active if it hid the active
 * row; selecting a hidden item expands its ancestors.
 * @accessibility Follows the WAI-ARIA Treegrid pattern with row focus. The native table
 * has `role="treegrid"` and is multiselectable in multiple mode. Rows report their level,
 * position among their siblings, expanded state, selection, and position among all
 * visible rows, so screen readers describe rows that are not rendered. A roving tabindex
 * keeps the focused row rendered while the treegrid scrolls. Supports arrow keys
 * (RTL-aware Left and Right expand, collapse, enter, and leave branches), Home, End, Page
 * Up, Page Down, Shift to extend, Ctrl to move without selecting, Space, typeahead on the
 * first column or the column marked typeahead, and Ctrl+A. Header buttons sort with Enter
 * or Space. Give the treegrid an accessible name with `aria-label`.
 *
 * @slot footer - Content after the rows, such as a button that adds a row.
 *
 * @prop {DataTreegridColumn[]} columns - The columns: `{ id, label, title, width, data,
 * format, compare, sortedBySource, typeahead, renderCell, renderHeader }`, as in the data
 * table. In the first column, `renderCell` receives the element beside the chevron rather
 * than the cell. A column sorted by source leaves each branch's children in the order you
 * provide, and later sort columns order runs of equal values within it. Columns sorted by
 * source must lead the sort: clicking a header drops the entries that conflict with it,
 * and other conflicting entries are ignored.
 * @prop {DataTableSortEntry[]} sort - The sort, in priority order, as `{ column,
 * direction }` entries whose direction is `ascending` or `descending`. Entries naming
 * unknown columns are ignored.
 * @prop {string} [selection-mode=single] - How many rows can be selected.
 * @values selection-mode: single, multiple, none
 * @prop {boolean} [select-added=false] - Selects the last new visible item when a
 * provision adds items whose keys the treegrid has not shown before.
 * @prop {string|null} ariaLabel - Names the native table.
 * @prop {unknown[]} items - The root items, read-only.
 * @prop {unknown[]} selection - The keys of the selected rows in display order,
 * read-only. With the default key, these are the items. Only visible rows can be
 * selected.
 * @prop {unknown[]} selectedItems - The selected items in display order, read-only.
 * @prop {unknown|null} activeItem - The item of the focused, most recently chosen row,
 * read-only.
 *
 * @method provision<Item>(provision: DataTreegridProvision<Item>): void - Renders every
 * visible row: `{ items, key, children, hasChildren, expanded, render }`. Children
 * default to the item's `items` property and may be any iterable. With
 * `hasChildren(item)`, children load only when their branch first expands, and a branch
 * whose children turn out empty becomes a leaf. `expanded(item)` decides whether a branch
 * starts expanded the first time its key appears. The row renderer runs whenever a row
 * shows an item, so it must reset any attribute it sets. Children may also arrive in a
 * promise: the branch shows a spinner while they load, and if the promise rejects the
 * branch collapses, so expanding it again retries. Pass the has-children callback with
 * asynchronous children, or every branch starts loading at once; searches for items then
 * cover only branches that have loaded.
 * @method virtualize<Item>(provision: DataTreegridProvision<Item>): void - Renders only
 * the rows near the visible area, reusing row elements as the treegrid scrolls. Accepts
 * the provision fields plus `itemSize`, the row height in pixels, which is otherwise
 * measured, and `overscan`, the number of extra rows rendered on each side (default 8).
 * Calling it again keeps the scroll position, sort, expansion, and surviving selection.
 * @method refresh(): void - Renders the rows in view again and rereads their column
 * values, for when items changed without a new provision. Rows keep their order until
 * the next sort or provision.
 * @method select(items: readonly unknown[], options?: { active?: unknown; source?:
 * SelectionSource }): void - Selects the given items, expanding their ancestors, and
 * makes `active`, by default the last one, the active row.
 * @method moveActive(step: number, options?: { extend?: boolean; source?: SelectionSource
 * }): void - Moves the active row by `step` rows and selects it, or with `extend` selects
 * the range from the anchor. Focus moves only if a row had it.
 * @method expand(item: unknown): void - Expands the item's branch.
 * @method collapse(item: unknown): void - Collapses the item's branch.
 * @method expandAll(): void - Expands every branch, loading all children. Branches whose
 * children load asynchronously expand once loaded, without expanding their own branches.
 * @method collapseAll(): void - Collapses every branch.
 * @method isExpanded(item: unknown): boolean - Returns whether the item's branch is
 * expanded.
 * @method scrollToItem(item: unknown, options?: { align?: 'nearest' | 'start' | 'center'
 * | 'end' }): void - Expands the item's ancestors and scrolls its row into view.
 * @method itemFor(node: Node): unknown - Returns the item of the row containing `node`,
 * or null.
 * @method columnFor(node: Node): string | null - Returns the id of the column whose
 * header or body cell contains `node`, or null.
 * @method focus(options?: FocusOptions): void - Focuses the active row, or the first row.
 * @event {{ selection: unknown[], active: unknown, source: 'pointer' | 'keyboard' | 'api'
 * }} ltc-selection-change - Emitted when the selection or the active row changes,
 * including when a provision or a collapse removes them. `active` is the active row's key
 * or null.
 * @event {{ items: unknown[], source: 'pointer' | 'keyboard' | 'api' }} ltc-expand -
 * Emitted when branches expand.
 * @event {{ item: unknown, error: unknown }} ltc-load-error - Emitted when a branch's
 * children fail to load. The branch collapses, and expanding it again retries.
 * @event {{ items: unknown[], source: 'pointer' | 'keyboard' | 'api' }} ltc-collapse -
 * Emitted when branches collapse.
 * @event {{ sort: DataTableSortEntry[], source: 'pointer' | 'keyboard' | 'api' }}
 * ltc-sort-change - Emitted when the sort changes, including when a column sorted by
 * source needs the items provided again.
 * @event {{ column: string, width: number }} ltc-column-resize - Emitted when the user
 * finishes resizing a column. `width` is in pixels.
 */
class LatticeDataTreegrid extends LatticeComponent.present(DataTreegridPresenter) {
    static defaultTagName = 'ltc-data-treegrid';
    static dependencies = [LatticeIcon];
}

export default LatticeDataTreegrid;
