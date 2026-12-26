import LatticeComponent from '../../core/LatticeComponent.js';
import TreeItemPresenter from './TreeItemPresenter.js';

/*
 * @name Tree Item
 * @tag ltc-tree-item
 * @description A tree item represents a hierarchical node in a tree. It emits
 * ltc-expand and ltc-collapse whenever it expands or collapses.
 *
 * @default-slot body - The tree item's content.
 * @slot nodes - The child nodes of the tree item. Child tree items are appended to this
 * slot automatically.
 *
 * @prop {boolean} [expanded=false] - Expands the tree item.
 * @prop {boolean} [selected=false] - Draws the tree item in a selected state.
 * @prop {boolean} [disabled=false] - Disables the tree item.
 * @prop {string} value - The value the tree reports when the item is selected.
 * Defaults to the item's label text.
 *
 * @method select() - Selects the item.
 * @method deselect() - Deselects the item.
 * @method getTextLabel() - Returns the item's label text without its child items.
 * @event ltc-expand - Emitted when the item expands.
 * @event ltc-collapse - Emitted when the item collapses.
 */
class LatticeTreeItem extends LatticeComponent.present(TreeItemPresenter) {
    static defaultTagName = 'ltc-tree-item';
    static isTreeItem = true;

    get isLeaf() {
        return !this.presenter.hasChildren;
    }
}

export default LatticeTreeItem;
