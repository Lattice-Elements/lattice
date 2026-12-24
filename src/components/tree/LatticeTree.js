import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeTreeItem from '../tree-item/LatticeTreeItem.js';
import TreePresenter from './TreePresenter.js';

/*
 * @name Tree
 * @tag ltc-tree
 * @description Trees provide a way to present hierarchical data or controls.
 *
 * @default-slot body - The tree's content.
 *
 * @prop {string} [selection-mode=single] - The selection mode to use for items in the
 * tree.
 * @values selection-mode: single, multiple, leaf
 * @prop {string} publish - A key that subscribers, such as routers, use to follow
 * the tree's selection.
 * @prop {string} [size=medium] - The size to use for items in the tree.
 * @values size: small, medium, large
 *
 * @method provision(provision) - Replaces the items with ones built from data:
 * `{ items, render(element, item) }`. An item's `items` become its child items.
 */
class LatticeTree extends LatticeComponent.present(TreePresenter) {
    static defaultTagName = 'ltc-tree';
    static dependencies = [LatticeTreeItem];

    get selection() {
        return this.presenter.selection;
    }
}

export default LatticeTree;
