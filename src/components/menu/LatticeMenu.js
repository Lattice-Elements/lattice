import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeDivider from '../divider/LatticeDivider.js';
import LatticeMenuItem from '../menu-item/LatticeMenuItem.js';
import MenuPresenter from './MenuPresenter.js';

/*
 * @name Menu
 * @tag ltc-menu
 * @description Menus contain a list of menu items. Arrow keys, Home, and End move
 * focus between items, and typing a label's first letters focuses the matching item.
 *
 * @method provision(provision) - Replaces the items with ones built from data:
 * `{ items, render(element, item), isDivider(item) }`. An item's `items`, an array or a
 * function returning one, become its submenu, created when the submenu first opens.
 */
class LatticeMenu extends LatticeComponent.present(MenuPresenter) {
    static defaultTagName = 'ltc-menu';

    static get dependencies() {
        return [LatticeDivider, LatticeMenuItem];
    }
}

export default LatticeMenu;
