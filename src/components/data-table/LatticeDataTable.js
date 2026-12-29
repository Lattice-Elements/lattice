import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeIcon from '../icon/LatticeIcon.js';
import DataTablePresenter from './DataTablePresenter.js';

/*
 * @name Data Table
 * @tag ltc-data-table
 * @description Data tables display items as sortable, resizable rows of columns with
 * row selection. Supports virtualized scrolling for large datasets or full rendering
 * via `provision()`.
 * @usage Set `columns`, give the table a height so it can scroll, and pass items to
 * `virtualize()` to render only rows near the viewport, or to `provision()` to render
 * every row. Filter items before passing them in.
 * @usage Clicking a header sorts by that column alone, Shift+click adds it as the first
 * sort, Ctrl+click adds it as the last, and clicking a sorted header reverses and then
 * removes it. Rows are identified by `key(item)` (defaulting to the item itself) so
 * selection follows items through sorting and new provisions; when the active item
 * disappears, the nearest earlier survivor becomes active.
 * @accessibility Follows the WAI-ARIA Grid pattern with row focus. The native table has
 * `role="grid"` and is multiselectable in multiple mode. Rows report their selection and
 * their position among all items, so screen readers count rows that are not rendered, and
 * the primary sorted header reports its direction with `aria-sort`. A roving tabindex
 * keeps the focused row rendered while the table scrolls. Supports arrow keys, Home, End,
 * Page Up, Page Down, Shift to extend, Ctrl to move without selecting, Space, typeahead
 * on the first column or the column marked typeahead, and Ctrl+A. Header buttons sort
 * with Enter or Space. Give the table an accessible name with `aria-label`.
 *
 * @slot footer - Content after the rows, such as a button that adds a row.
 *
 * @prop {DataTableColumn[]} columns - The columns: `{ id, label, title, width, data,
 * format, compare, sortedBySource, typeahead, renderCell, renderHeader }`. `id` defaults
 * to the camel-cased label, and `data` defaults to reading the item's `id` property.
 * Other fields are ignored. A header renderer fills the label inside the sort button
 * instead of the label text, so keep an accessible name in what it renders. A column
 * sorted by source leaves the items in the order you provide, so re-sort them and provide
 * them again when the sort changes. Its comparator only decides which neighboring values
 * are equal, so later sort columns can order those runs. Columns sorted by source must
 * lead the sort: clicking a header drops the entries that conflict with it, and other
 * conflicting entries are ignored.
 * @prop {DataTableSortEntry[]} sort - The sort, in priority order, as `{ column,
 * direction }` entries whose direction is `ascending` or `descending`. Entries naming
 * unknown columns are ignored.
 * @prop {string} [selection-mode=single] - How many rows can be selected.
 * @values selection-mode: single, multiple, none
 * @prop {boolean} [select-added=false] - Selects the last new item when a provision adds
 * items whose keys the table has not shown before.
 * @prop {string|null} ariaLabel - Names the native table.
 * @prop {unknown[]} items - The items in display order, read-only.
 * @prop {unknown[]} selection - The keys of the selected rows in display order,
 * read-only. With the default key, these are the items.
 * @prop {unknown[]} selectedItems - The selected items in display order, read-only.
 * @prop {unknown|null} activeItem - The item of the focused, most recently chosen row,
 * read-only.
 *
 * @method provision<Item>(provision: DataTableProvision<Item>): void - Renders every item
 * as a row: `{ items, key(item), render(row, item) }`. `render` runs whenever a row shows
 * an item, so it must reset any attribute it sets.
 * @method virtualize<Item>(provision: DataTableProvision<Item>): void - Renders only the
 * rows near the visible area, reusing row elements as the table scrolls. Accepts the
 * provision fields plus `itemSize`, the row height in pixels, which is otherwise
 * measured, and `overscan`, the number of extra rows rendered on each side (default 8).
 * Calling it again keeps the scroll position, sort, and surviving selection.
 * @method refresh(): void - Renders the rows in view again and rereads their column
 * values, for when items changed without a new provision. Rows keep their order until
 * the next sort or provision.
 * @method select(items: readonly unknown[], options?: { active?: unknown; source?:
 * SelectionSource }): void - Selects the given items and makes `active`, by default the
 * last one, the active row.
 * @method moveActive(step: number, options?: { extend?: boolean; source?: SelectionSource
 * }): void - Moves the active row by `step` rows and selects it, or with `extend` selects
 * the range from the anchor. Focus moves only if a row had it.
 * @method scrollToItem(item: unknown, options?: { align?: 'nearest' | 'start' | 'center'
 * | 'end' }): void - Scrolls the item's row into view.
 * @method itemFor(node: Node): unknown - Returns the item of the row containing `node`,
 * or null.
 * @method columnFor(node: Node): string | null - Returns the id of the column whose
 * header or body cell contains `node`, or null.
 * @method focus(options?: FocusOptions): void - Focuses the active row, or the first row.
 * @event {{ selection: unknown[], active: unknown, source: 'pointer' | 'keyboard' | 'api'
 * }} ltc-selection-change - Emitted when the selection or the active row changes,
 * including when a provision removes them. `active` is the active row's key or null.
 * @event {{ sort: DataTableSortEntry[], source: 'pointer' | 'keyboard' | 'api' }}
 * ltc-sort-change - Emitted when the sort changes, including when a column sorted by
 * source needs the items provided again.
 * @event {{ column: string, width: number }} ltc-column-resize - Emitted when the user
 * finishes resizing a column. `width` is in pixels.
 */
class LatticeDataTable extends LatticeComponent.present(DataTablePresenter) {
    static defaultTagName = 'ltc-data-table';
    static dependencies = [LatticeIcon];
}

export default LatticeDataTable;
