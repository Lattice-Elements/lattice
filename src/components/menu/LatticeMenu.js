import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeDivider from '../divider/LatticeDivider.js';
import LatticeMenuItem from '../menu-item/LatticeMenuItem.js';
import MenuPresenter from './MenuPresenter.js';

/*
 * @name Menu
 * @tag ltc-menu
 * @description Menus present a list of `ltc-menu-item` actions or choices with optional
 * nested submenus. When items include prefixes, labels align across the menu (set
 * `--ltc-menu-prefix-size` for prefixes wider than `1em`).
 * @accessibility Follows the WAI-ARIA Menu pattern with `role="menu"` and roving
 * tabindex. Supports ArrowUp, ArrowDown, Home, End, Enter, Space, typeahead search, and
 * ArrowRight/ArrowLeft for nested submenus.
 *
 * @method provision<Item>(provision: Provision<LatticeMenuItem, Item>): void - Replaces
 * the items with ones built from data: `{ items, render(element, item), isDivider(item)
 * }`. An item's `items`, an array or a function returning one, become its submenu,
 * created when the submenu first opens.
 */
class LatticeMenu extends LatticeComponent.present(MenuPresenter) {
    static defaultTagName = 'ltc-menu';

    static get dependencies() {
        return [LatticeDivider, LatticeMenuItem];
    }
}

export default LatticeMenu;
