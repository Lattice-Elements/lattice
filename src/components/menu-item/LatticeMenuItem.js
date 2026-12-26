import LatticeComponent from '../../core/LatticeComponent.js';
import MenuItemPresenter from './MenuItemPresenter.js';
import LatticeIcon from '../icon/LatticeIcon.js';
import LatticeMenu from '../menu/LatticeMenu.js';
import LatticePopup from '../popup/LatticePopup.js';

/*
 * @name Menu item
 * @tag ltc-menu-item
 * @description Menu items represent a single action or choice inside a menu. Options,
 * the choices inside a select, share their layout and slots and are documented below.
 *
 * @slot prefix - Content rendered before the item's label.
 * @default-slot body - The item's label.
 * @slot suffix - Content rendered after the item's label.
 * @slot submenu - Menu items that open in a submenu beside the item on hover, click,
 * Enter, or ArrowRight. The submenu and its popup are created the first time it opens.
 *
 * @prop {boolean} checked - Draws the item in a checked state.
 * @prop {boolean} [disabled=false] - Disables the item.
 * @prop {boolean} [loading=false] - Draws the item in a loading state.
 * @prop {string} type - The item's selection behavior.
 * @values type: checkbox, radio
 * @prop {string} value - The value associated with the item.
 *
 * @method getTextLabel() - Returns the item's label text without prefix or suffix.
 * @method showSubmenu() - Opens the item's submenu.
 * @method hideSubmenu() - Closes the item's submenu and any submenus nested in it.
 * @method provision(provision) - Builds the item's submenu from data when it first
 * opens. Takes the same object as the menu's `provision()`.
 * @event {{ item: LatticeMenuItem }} ltc-select - Emitted when the user chooses the
 * item.
 */
class LatticeMenuItem extends LatticeComponent.present(MenuItemPresenter) {
    static defaultTagName = 'ltc-menu-item';
    static isMenuItem = true;

    static get dependencies() {
        return [LatticeIcon, LatticeMenu, LatticePopup];
    }
}

export default LatticeMenuItem;
