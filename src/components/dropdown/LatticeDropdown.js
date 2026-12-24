import LatticeComponent from '../../core/LatticeComponent.js';
import DropdownPresenter from './DropdownPresenter.js';

/*
 * @name Dropdown
 * @tag ltc-dropdown
 * @description Dropdowns expose additional content that “drops down” in a panel.
 *
 * @default-slot body - The content to show in the dropdown.
 * @slot trigger - The dropdown’s trigger.
 *
 * @prop {boolean} [open=false] - Indicates whether the dropdown is open. You can toggle
 * this attribute to show and hide the dropdown, or you can use the show() and hide()
 * methods and this attribute will reflect the dropdown’s open state.
 * @prop {string} [placement='bottom-start'] - The preferred placement of the dropdown
 * panel. Note that the actual placement may vary as needed to keep the panel inside of
 * the viewport.
 * @values placement: top, top-start, top-end, bottom, bottom-start, bottom-end, right,
 * right-start, right-end, left, left-start, left-end
 * @prop {boolean} [disabled=false] - Disables the dropdown so the panel will not open.
 * @prop {number} [distance=0] - The distance in pixels from which to offset the panel
 * away from its trigger.
 * @prop {number} [skidding=0] - The distance in pixels from which to offset the panel
 * along its trigger.
 * @prop {boolean} [hoist=false] - Enable this option to prevent the panel from being
 * clipped when the component is placed inside a container with `overflow: auto|scroll`.
 * Hoisting uses a fixed positioning strategy that works in many, but not all, scenarios.
 * @prop {string} sync - Syncs the popup width or height to that of the trigger element.
 * @values sync: width, height, both, undefined
 *
 * @method show() - Shows the dropdown.
 * @method hide() - Hides the dropdown.
 * @method reposition() - Instructs the dropdown menu to reposition. Useful when the
 * position or size of the trigger changes when the menu is activated.
 */
class LatticeDropdown extends LatticeComponent.present(DropdownPresenter) {
    static defaultTagName = 'ltc-dropdown';
}

export default  LatticeDropdown;
