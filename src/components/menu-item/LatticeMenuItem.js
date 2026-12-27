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
 * @accessibility Exposes `role="menuitem"`, `menuitemcheckbox`, or `menuitemradio`
 * according to `type`, maintaining `aria-checked`, `aria-disabled`, `aria-busy` while
 * loading, and `aria-haspopup="menu"` / `aria-expanded` when a submenu is present.
 *
 * @slot prefix - Content rendered before the item's label.
 * @default-slot body - The item's label.
 * @slot suffix - Content rendered after the item's label.
 * @slot submenu - Menu items that open in a submenu beside the item on hover, click,
 * Enter, or ArrowRight. The submenu and its popup are created the first time it opens.
 *
 * @prop {string} text - The item's label text without prefix, suffix, or submenu. Set
 * it to change the label after the item is built.
 * @prop {boolean} [checked=false] - Draws the item in a checked state.
 * @prop {boolean} [disabled=false] - Disables the item.
 * @prop {boolean} [loading=false] - Draws the item in a loading state.
 * @prop {string|null} type - The item's selection behavior.
 * @values type: checkbox, radio
 * @prop {string|null} value - The value associated with the item.
 * @prop {boolean} hasSubmenu - Whether the item has a submenu, read-only.
 * @prop {LatticeMenu|null} submenu - The item's submenu, read-only. Reading it creates
 * the submenu if the item has one.
 * @prop {boolean} submenuOpen - Whether the item's submenu is open, read-only.
 *
 * @method getTextLabel(): string - Returns the item's label text, like `text`.
 * @method showSubmenu(): void - Opens the item's submenu.
 * @method hideSubmenu(): void - Closes the item's submenu and any submenus nested in it.
 * @method provision<Item>(provision: Provision<LatticeMenuItem, Item>): void - Builds
 * the item's submenu from data when it first opens. Takes the same object as the menu's
 * `provision()`.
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
