import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeTreeItem from '../tree-item/LatticeTreeItem.js';
import TreePresenter from './TreePresenter.js';

/*
 * @name Tree
 * @tag ltc-tree
 * @description Trees provide a way to present hierarchical data or controls. The tree
 * is one tab stop: the up and down arrows move between visible items, the right arrow
 * expands an item or moves to its first child, the left arrow collapses an item or
 * moves to its parent, Home and End move to the first and last items, typing a
 * label's first letters focuses the next visible item that matches, and Enter or
 * Space selects the focused item. The selection is the selected items in document
 * order, and every change to it emits ltc-selection-change whose detail.source is
 * pointer, keyboard, or api.
 * @accessibility Follows the WAI-ARIA Tree View pattern with `role="tree"`,
 * `aria-multiselectable` in `multiple` mode, and roving `tabindex`. Supports `ArrowUp`,
 * `ArrowDown`, `ArrowRight`, `ArrowLeft` (RTL-aware), `Home`, `End`, `Enter`, `Space`,
 * and typeahead search. Give the tree an accessible name via `aria-label` or
 * `aria-labelledby`.
 *
 * @default-slot body - The tree's content.
 *
 * @prop {string} [selection-mode=single] - The selection mode to use for items in the
 * tree.
 * @values selection-mode: single, multiple, leaf
 * @prop {string[]} selection - The values of the selected items in document order,
 * read-only.
 * @prop {string} publish - A key that subscribers, such as routers, use to follow
 * the tree's selection.
 * @prop {string} [size=medium] - The size to use for items in the tree.
 * @values size: small, medium, large
 *
 * @method provision<Item>(provision: Provision<LatticeTreeItem, Item>): void - Replaces
 * the items with ones built from data: `{ items, render(element, item) }`. An item's
 * `items` become its child items.
 * @event {{ selection: string[], source: 'pointer' | 'keyboard' | 'api' }}
 * ltc-selection-change - Emitted when the selection changes. `selection` holds the
 * selected items' values.
 */
class LatticeTree extends LatticeComponent.present(TreePresenter) {
    static defaultTagName = 'ltc-tree';
    static dependencies = [LatticeTreeItem];

    get selection() {
        return this.presenter.selection;
    }
}

export default LatticeTree;
