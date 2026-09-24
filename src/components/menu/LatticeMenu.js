import LatticeComponent from '../../core/LatticeComponent.js';
import MenuPresenter from './MenuPresenter.js';

/*
 * @name Menu
 * @tag ltc-menu
 * @description Menus contain a list of menu items.
 */

export default class LatticeMenu extends LatticeComponent {
    constructor() {
        super();
        this.presenter = new MenuPresenter(this);
    }
}
