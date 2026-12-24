import LatticeComponent from '../../core/LatticeComponent.js';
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
 * @prop {string} [size=medium] - The size to use for items in the tree.
 * @values size: small, medium, large
 */
class LatticeTree extends LatticeComponent.present(TreePresenter) {
    static defaultTagName = 'ltc-tree';

    get selection() {
        return this.presenter.selection;
    }
}

export default LatticeTree;
