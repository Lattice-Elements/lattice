import LatticeComponent from '../../core/LatticeComponent.js';
import MenuItemPresenter from './MenuItemPresenter.js';

/*
 * @name Menu item
 * @tag ltc-menu-item
 * @description Menu items represent a single selectable action inside a menu.
 *
 * @slot prefix - Content rendered before the item's label.
 * @default-slot body - The item's label.
 * @slot suffix - Content rendered after the item's label.
 * @slot submenu - A nested menu rendered as a submenu of the item.
 *
 * @prop {boolean} checked - Draws the item in a checked state.
 * @prop {boolean} [disabled=false] - Disables the item.
 * @prop {boolean} [loading=false] - Draws the item in a loading state.
 * @prop {string} type - The item's selection behavior.
 * @values type: checkbox, radio
 * @prop {string} value - The value associated with the item.
 */

export default class LatticeMenuItem extends LatticeComponent.present({
    accessors: [...MenuItemPresenter.properties],
}) {
    static get observedAttributes() { return MenuItemPresenter.properties; }

    constructor() {
        super();
        this.presenter = new MenuItemPresenter(this);
    }
}
