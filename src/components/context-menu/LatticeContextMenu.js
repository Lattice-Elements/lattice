import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeMenu from '../menu/LatticeMenu.js';
import LatticePopup from '../popup/LatticePopup.js';
import ContextMenuPresenter from './ContextMenuPresenter.js';

/*
 * @name Context menu
 * @tag ltc-context-menu
 * @description Context menus show an `ltc-menu` at the pointer when the user
 * right-clicks, or beside the focused element when they press Shift+F10 or the menu key.
 * @usage Call `show(event)` from your own `contextmenu` listener, so the listener can
 * decide what was clicked and fill the menu first, for example with the menu's
 * `provision()`. `show()` prevents the browser's own menu. Call `showAt(x, y)` to open
 * it at a viewport position instead.
 * @usage The menu waits hidden inside the context menu, and its `ltc-popup` is created
 * the first time it opens. The popup renders in the top layer, so ancestors never clip
 * it, and flips and shifts to stay in the viewport.
 * @accessibility Follows the WAI-ARIA Menu pattern. Opening moves focus to the first
 * item. The menu closes on Escape, on selection, on a pointer press outside it, or when
 * focus leaves it. Closing with Escape or a selection returns focus to the element that
 * had it before the menu opened.
 *
 * @default-slot body - The `ltc-menu` to show.
 *
 * @prop {boolean} open - Whether the context menu is open, read-only.
 *
 * @method show(event: MouseEvent): void - Opens the menu for a `contextmenu` event: at
 * the pointer for a right-click, or below the event's target when opened from the
 * keyboard.
 * @method showAt(x: number, y: number): void - Opens the menu at a viewport position.
 * @method hide(): void - Closes the menu.
 * @event ltc-show - Emitted when the context menu opens.
 * @event ltc-hide - Emitted when the context menu closes.
 */
class LatticeContextMenu extends LatticeComponent.present(ContextMenuPresenter) {
    static defaultTagName = 'ltc-context-menu';
    static dependencies = [LatticeMenu, LatticePopup];
}

export default LatticeContextMenu;
