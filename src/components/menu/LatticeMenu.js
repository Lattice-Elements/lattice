import LatticeComponent from '../../core/LatticeComponent.js';
import MenuPresenter from './MenuPresenter.js';

/*
 * @name Menu
 * @tag ltc-menu
 * @description Menus contain a list of menu items.
 */
class LatticeMenu extends LatticeComponent.present(MenuPresenter) {
    static defaultTagName = 'ltc-menu';
}

export default LatticeMenu;
