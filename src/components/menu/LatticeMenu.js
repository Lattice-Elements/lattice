import LatticeComponent from '../../core/LatticeComponent.js';
import MenuPresenter from './MenuPresenter.js';

/*
 * @name Menu
 * @tag ltc-menu
 * @description Menus contain a list of menu items. Arrow keys, Home, and End move
 * focus between items, and typing a label's first letters focuses the matching item.
 */
class LatticeMenu extends LatticeComponent.present(MenuPresenter) {
    static defaultTagName = 'ltc-menu';
}

export default LatticeMenu;
