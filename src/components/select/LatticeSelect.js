import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeDivider from '../divider/LatticeDivider.js';
import LatticeMenu from '../menu/LatticeMenu.js';
import LatticeOption from '../option/LatticeOption.js';
import LatticePopup from '../popup/LatticePopup.js';
import LatticeTag from '../tag/LatticeTag.js';
import SelectPresenter from './SelectPresenter.js';

/*
 * @name Select
 * @tag ltc-select
 * @description Selects let users choose one or more values from a dropdown list. Use
 * `ltc-option` children for a standard listbox, or `ltc-menu-item` children for nested
 * submenu choices.
 * @usage When using `ltc-menu-item` children, the trigger displays the chosen item's
 * path. A single select precedes the chosen label with a copy of the choice's `prefix`
 * unless the select provides its own. To build a label from other elements, wrap the
 * select in a native label element; keep buttons and links outside it.
 * @usage The list waits hidden inside the select, and its `ltc-popup` is created the
 * first time the select opens, so styles that target the popup apply from then on.
 * @accessibility Follows the WAI-ARIA Combobox pattern with `ltc-option` children
 * (`role="combobox"` with listbox popup and active-descendant tracking) and the Menu
 * Button pattern with `ltc-menu-item` children (`role="button"`, naming both label and
 * selected value). Supports arrow keys, Home, End, Enter, Space, Escape, and typeahead.
 * Always provide a `label` or wrapping native label.
 *
 * @slot label - The select's label. Use the label attribute for plain text.
 * @slot prefix - Content displayed inside the select before its value.
 * @slot suffix - Content displayed inside the select after its value.
 * @slot help-text - Text that describes how to use the select.
 * @slot expand-icon - An icon shown instead of the chevron. It turns over while the list
 * is open.
 * @slot clear-icon - An icon shown in the clear button instead of the default one.
 * @default-slot body - The choices: `ltc-option` or `ltc-menu-item` elements, with
 * `ltc-divider` between groups.
 *
 * @prop {string|null} label - The select's label.
 * @prop {string} [labelPosition=top] - The label's position relative to the select.
 * @values labelPosition: top, start
 * @prop {string|null} name - The name used for form submission.
 * @prop {string|string[]} value - The selected value. With `multiple`, an array of
 * values, and a space-separated list in the attribute. The attribute is also the reset
 * value.
 * @prop {string|null} placeholder - Text displayed when nothing is selected.
 * @prop {boolean} [multiple=false] - Allows more than one value to be selected.
 * @prop {number} [maxOptionsVisible=3] - The number of selected labels shown before
 * the rest are summarized as "+N". Use 0 to show all of them.
 * @prop {boolean} [tags=false] - With `multiple`, shows the selected labels as
 * removable `ltc-tag` elements that wrap onto more lines.
 * @prop {string} [display=default] - How selected choices are shown in the control.
 * With `prefix`, shows each selected choice's `prefix` in a compact single-line row,
 * falling back to its label when it has no prefix.
 * @values display: default, prefix
 * @prop {SelectDisplayRenderer|null} [renderDisplay=null] - Custom renderer for the
 * selected display when one or more choices are selected. Receives `(choices, select)`
 * and returns a node, string, or iterable of nodes and strings.
 * @prop {boolean} [clearable=false] - Adds a button that clears the value.
 * @prop {boolean} [disabled=false] - Disables the select.
 * @prop {boolean} [required=false] - Requires a value before the form can be submitted.
 * @prop {boolean} [open=false] - Whether the list is open.
 * @prop {string} [size=medium] - The select's size.
 * @values size: small, medium, large
 * @prop {string} [variant=standard] - The select's style variant.
 * @values variant: standard, filled
 * @prop {boolean} [pill=false] - Draws the select with fully rounded ends.
 * @prop {string} [placement=bottom-start] - The preferred placement of the list.
 * @values placement: top, top-start, top-end, bottom, bottom-start, bottom-end, right,
 * right-start, right-end, left, left-start, left-end
 * @prop {string} [sync=min-width] - Matches the list's size to the select.
 * @values sync: min-width, width, height, both, min-height, min-both, none
 * @prop {number} [distance=0] - The distance in pixels between the list and the select.
 * @prop {number} [skidding=0] - The distance in pixels to slide the list along the
 * select.
 * @prop {HTMLFormElement|null} form - The form the select belongs to, read-only.
 * @prop {ValidityState} validity - The select's validity states, read-only.
 * @prop {string} validationMessage - The message shown when the select is invalid,
 * read-only.
 * @prop {boolean} willValidate - Whether the select takes part in form validation,
 * read-only.
 *
 * @method show(): void - Opens the list.
 * @method hide(): void - Closes the list.
 * @method reposition(): void - Repositions the list. Useful when the select moves while
 * open.
 * @method focus(options?: FocusOptions): void - Focuses the select.
 * @method blur(): void - Removes focus from the select.
 * @method checkValidity(): boolean - Returns whether the select satisfies its
 * constraints.
 * @method reportValidity(): boolean - Checks validity and shows the browser's message if
 * invalid.
 * @method setCustomValidity(message: string): void - Sets a custom validation message;
 * empty clears it.
 * @method provision<Item>(provision: Provision<LatticeOption | LatticeMenuItem, Item>):
 * void - Replaces the choices with ones built from data: `{ items, render(element,
 * item), isDivider(item) }`. Items with nested `items` make the select a nested menu
 * whose submenus are created when first opened.
 * @event ltc-show - Emitted when the list opens.
 * @event ltc-hide - Emitted when the list closes.
 * @event input - Emitted when the user chooses, removes, or clears a value.
 * @event change - Emitted after `input` when the user chooses, removes, or clears a
 * value.
 * @event ltc-clear - Emitted when the clear button empties the select, before the `input`
 * and `change` events it also fires.
 */
class LatticeSelect extends LatticeComponent.present(SelectPresenter) {
    static defaultTagName = 'ltc-select';
    static formAssociated = true;
    static dependencies = [
        LatticeDivider, LatticeMenu, LatticeOption, LatticePopup, LatticeTag,
    ];

    formResetCallback() {
        this.presenter.resetValues();
    }

    formDisabledCallback(disabled) {
        this.presenter.setFormDisabled(disabled);
    }

    formStateRestoreCallback(state) {
        const values = state instanceof FormData ? state.getAll(this.name) : state;
        this.presenter.value = values;
    }
}

export default LatticeSelect;
