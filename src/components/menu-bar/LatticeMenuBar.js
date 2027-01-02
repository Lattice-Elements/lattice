import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeButton from '../button/LatticeButton.js';
import LatticeDropdown from '../dropdown/LatticeDropdown.js';
import LatticeMenu from '../menu/LatticeMenu.js';
import MenuBarPresenter from './MenuBarPresenter.js';

/*
 * @name Menu Bar
 * @tag ltc-menu-bar
 * @description Menu bars hold a row of dropdown menus and buttons, like the menus at
 * the top of a desktop application. While one menu is open, pointing at another menu's
 * trigger opens that menu instead.
 * @usage Write each menu as an `ltc-dropdown` with an `ltc-button` trigger and an
 * `ltc-menu`, and each standalone action as an `ltc-button`. The menu bar removes their
 * borders and backgrounds and gives buttons without a `size` a compact height. Other
 * children are left alone and skipped by the keyboard.
 * @usage The menu bar sets up the items it has when it builds. To replace them later,
 * call `provision()`.
 * @accessibility Follows the WAI-ARIA Menubar pattern. Sets `role="menubar"` on the host
 * and `role="menuitem"` on each item's native button, and keeps a single tab stop with a
 * roving tabindex. ArrowLeft and ArrowRight move between items and, while a menu is
 * open, open the neighboring menu. Inside a menu, ArrowRight opens a submenu or moves to
 * the next menu, and ArrowLeft closes a submenu or moves to the previous menu. Home and
 * End move to the first and last items.
 *
 * @default-slot body - The menu bar's `ltc-dropdown` menus and `ltc-button` actions.
 *
 * @prop {string|null} label - An accessible label for the menu bar.
 *
 * @method provision<Item>(provision: Provision<LatticeButton | LatticeMenuItem, Item>):
 * void - Replaces the items with ones built from data: `{ items, render(element, item),
 * isDivider(item) }`. A top-level item with `items` becomes a menu with an `ltc-button`
 * trigger, and one without becomes an `ltc-button`. When a menu's `items` is a function,
 * the menu is rebuilt each time it opens, so it reflects current state.
 */
class LatticeMenuBar extends LatticeComponent.present(MenuBarPresenter) {
    static defaultTagName = 'ltc-menu-bar';

    static dependencies = [LatticeButton, LatticeDropdown, LatticeMenu];
}

export default LatticeMenuBar;
