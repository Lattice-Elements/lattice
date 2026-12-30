import LatticeComponent from '../../core/LatticeComponent.js';
import TreeItemPresenter from './TreeItemPresenter.js';

/*
 * @name Tree Item
 * @tag ltc-tree-item
 * @description Tree items represent hierarchical nodes inside `ltc-tree`.
 * @accessibility Exposes `role="treeitem"` with selected, disabled, and branch expanded
 * ARIA states (nested children sit inside `role="group"`), managed by its parent
 * `ltc-tree` roving tabindex.
 *
 * @default-slot body - The tree item's content.
 * @slot nodes - The child nodes of the tree item. Child tree items are appended to this
 * slot automatically.
 * @slot expand-icon - An icon shown instead of the chevron while the item is collapsed.
 * Defaults to the tree's `expand-icon`.
 * @slot collapse-icon - An icon shown instead of the chevron while the item is expanded.
 * Defaults to the tree's `collapse-icon`.
 *
 * @prop {string} text - The item's label text without its child items. Set it to change
 * the label after the item is built.
 * @prop {boolean} [expanded=false] - Expands the tree item.
 * @prop {boolean} [selected=false] - Draws the tree item in a selected state.
 * @prop {boolean} [disabled=false] - Disables the tree item.
 * @prop {string|null} value - The value the tree reports when the item is selected.
 * Defaults to the item's label text.
 * @prop {string} selectionValue - The value the tree reports for the item, read-only: its
 * `value`, or its label text without one.
 * @prop {boolean} isLeaf - Whether the item has no child items, read-only.
 * @prop {LatticeTreeItem|null} parentTreeItem - The tree item that contains this one,
 * read-only. Null for the tree's top-level items.
 * @prop {LatticeTreeItem[]} childTreeItems - The item's direct child tree items in
 * document order, read-only.
 *
 * @method select(): void - Selects the item.
 * @method deselect(): void - Deselects the item.
 * @method getTextLabel(): string - Returns the item's label text, like `text`.
 * @method append(...nodes: (Node | string)[]): void - Adds nodes to the item. Tree items
 * become its child items.
 * @method focus(options?: FocusOptions): void - Sets focus on the item.
 * @event ltc-expand - Emitted when the item expands.
 * @event ltc-collapse - Emitted when the item collapses.
 */
class LatticeTreeItem extends LatticeComponent.present(TreeItemPresenter) {
    static defaultTagName = 'ltc-tree-item';
    static isTreeItem = true;

    get isLeaf() {
        return !this.presenter.hasChildren;
    }

    get parentTreeItem() {
        return this.presenter.parentItem;
    }

    get childTreeItems() {
        return this.presenter.childItems;
    }
}

export default LatticeTreeItem;
