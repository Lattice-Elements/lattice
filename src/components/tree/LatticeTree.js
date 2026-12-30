import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeTreeItem from '../tree-item/LatticeTreeItem.js';
import TreePresenter from './TreePresenter.js';

/*
 * @name Tree
 * @tag ltc-tree
 * @description Trees present hierarchical items written in markup with expandable
 * branches and single or multiple selection. For large or data-driven hierarchies, use
 * `ltc-data-tree`.
 * @accessibility Follows the WAI-ARIA Tree View pattern with `role="tree"`,
 * `aria-multiselectable` in `multiple` mode, and roving tabindex. Supports arrow keys
 * (RTL-aware), Home, End, Enter, Space, and typeahead search. Give the tree an accessible
 * name via `aria-label` or `aria-labelledby`.
 *
 * @default-slot body - The tree's content.
 * @slot expand-icon - An icon that items with children show instead of the chevron
 * while collapsed. Each item gets a copy unless it has its own.
 * @slot collapse-icon - An icon that items with children show instead of the chevron
 * while expanded. Each item gets a copy unless it has its own.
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
