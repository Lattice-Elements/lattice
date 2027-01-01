import LatticeComponent from '../../core/LatticeComponent.js';
import LatticePopup from '../popup/LatticePopup.js';
import DropdownPresenter from './DropdownPresenter.js';

/*
 * @name Dropdown
 * @tag ltc-dropdown
 * @description Dropdowns expose additional content in a floating panel anchored to a
 * trigger. The panel renders in the browser's top layer so ancestors never clip it, and
 * scrolls when taller than the available space.
 * @usage The panel content waits hidden inside the dropdown, and its `ltc-popup` is
 * created the first time the dropdown opens, so styles that target the popup apply from
 * then on.
 * @accessibility Follows the WAI-ARIA Menu Button pattern. Sets `aria-haspopup` and
 * `aria-expanded` on the trigger, opens with ArrowDown, ArrowUp, Enter, or Space and
 * moves focus into the menu, and closes on Escape or focus loss while returning focus to
 * the trigger.
 *
 * @default-slot body - The content to show in the dropdown, usually an ltc-menu.
 * @slot trigger - The dropdown's trigger, usually an ltc-button.
 *
 * @prop {boolean} [open=false] - Indicates whether the dropdown is open. You can toggle
 * this attribute to show and hide the dropdown, or use the show() and hide() methods.
 * @prop {string} [placement=bottom-start] - The preferred placement of the panel. The
 * actual placement may vary to keep the panel inside the viewport.
 * @values placement: top, top-start, top-end, bottom, bottom-start, bottom-end, right,
 * right-start, right-end, left, left-start, left-end
 * @prop {boolean} [disabled=false] - Disables the dropdown so the panel will not open.
 * @prop {boolean} [stayOpenOnSelect=false] - Keeps the panel open when a menu item is
 * selected, which suits checkbox items.
 * @prop {number} [distance=0] - The distance in pixels between the panel and its trigger.
 * @prop {number} [skidding=0] - The distance in pixels to slide the panel along its
 * trigger.
 * @prop {string} [sync=min-width] - Sizes the panel to its trigger. The default grows the
 * panel to at least the trigger's width without shrinking wider content.
 * @values sync: min-width, width, height, both, min-height, min-both, none
 *
 * @method show(): void - Shows the dropdown.
 * @method hide(): void - Hides the dropdown.
 * @method reposition(): void - Repositions the panel. Useful when the trigger's position
 * or size changes while the dropdown is open.
 * @event ltc-show - Emitted when the dropdown opens.
 * @event ltc-hide - Emitted when the dropdown closes.
 */
class LatticeDropdown extends LatticeComponent.present(DropdownPresenter) {
    static defaultTagName = 'ltc-dropdown';
    static isDropdown = true;
    static dependencies = [LatticePopup];
}

export default LatticeDropdown;
