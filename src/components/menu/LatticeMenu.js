import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeDivider from '../divider/LatticeDivider.js';
import LatticeMenuItem from '../menu-item/LatticeMenuItem.js';
import MenuPresenter from './MenuPresenter.js';

/*
 * @name Menu
 * @tag ltc-menu
 * @description Menus contain a list of menu items. Arrow keys, Home, and End move
 * focus between items, and typing a label's first letters focuses the matching item.
 * When some items have a prefix, the labels of the others align with them. Prefixes
 * wider than `1em` need their width in `--ltc-menu-prefix-size`.
 * @accessibility Follows the WAI-ARIA Menu pattern with `role="menu"` and roving
 * `tabindex`. Supports `ArrowUp`, `ArrowDown`, `Home`, `End`, `Enter`, `Space`, typeahead
 * search, and `ArrowRight`/`ArrowLeft` for nested submenus.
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
