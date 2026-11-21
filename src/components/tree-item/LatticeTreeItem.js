import LatticeComponent from '../../core/LatticeComponent.js';
import TreeItemPresenter from './TreeItemPresenter.js';

/*
 * @name Tree Item
 * @tag ltc-tree-item
 * @description An item in a Tree.
 *
 * @default-slot body - The tree item's content.
 * @slot nodes - The child nodes of the tree item. Child tree items are appended to this
 * slot automatically.
 */
class LatticeTreeItem extends LatticeComponent.present(TreeItemPresenter) {
    static defaultTagName = 'ltc-tree-item';
    static isTreeItem = true;
}

export default LatticeTreeItem;
