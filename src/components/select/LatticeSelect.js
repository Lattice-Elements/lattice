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
 * @description Selects let users choose one or more values from a list of options.
 * With `ltc-option` children the select is a listbox; with `ltc-menu-item` children,
 * whose submenus nest choices, it opens a menu and shows the chosen item's path,
 * preceded by a copy of the item's prefix unless the select has its own.
 * To build a label from other elements, wrap the select in a native label element;
 * keep buttons and links outside it.
 *
 * @slot label - The select's label. Use the label attribute for plain text.
 * @slot prefix - Content displayed inside the select before its value.
 * @slot suffix - Content displayed inside the select after its value.
 * @slot help-text - Text that describes how to use the select.
 * @default-slot body - The choices: `ltc-option` or `ltc-menu-item` elements, with
 * `ltc-divider` between groups.
 *
 * @prop {string} label - The select's label.
 * @prop {string} [labelPosition=top] - The label's position relative to the select.
 * @values labelPosition: top, start
 * @prop {string} name - The name used for form submission.
 * @prop {string} value - The selected value. With `multiple`, an array of values, and a
 * space-separated list in the attribute. The attribute is also the reset value.
 * @prop {string} placeholder - Text displayed when nothing is selected.
 * @prop {boolean} [multiple=false] - Allows more than one value to be selected.
 * @prop {number} [maxOptionsVisible=3] - The number of selected labels shown before
 * the rest are summarized as "+N". Use 0 to show all of them.
 * @prop {boolean} [tags=false] - With `multiple`, shows the selected labels as
 * removable `ltc-tag` elements that wrap onto more lines.
 * @prop {boolean} [clearable=false] - Adds a button that clears the value.
 * @prop {boolean} [disabled=false] - Disables the select.
 * @prop {boolean} [required=false] - Requires a value before the form can be submitted.
 * @prop {boolean} [open=false] - Whether the list is open.
 * @prop {string} [size=medium] - The select's size.
 * @values size: small, medium, large
 * @prop {string} [placement=bottom-start] - The preferred placement of the list.
 * @prop {string} [sync=min-width] - Matches the list's size to the select.
 * @values sync: width, height, both, min-width, min-height, min-both
 *
 * @method show() - Opens the list.
 * @method hide() - Closes the list.
 * @method focus(options) - Focuses the select.
 * @method blur() - Removes focus from the select.
 * @method checkValidity() - Returns whether the select satisfies its constraints.
 * @method reportValidity() - Checks validity and shows the browser's message if invalid.
 * @method setCustomValidity(message) - Sets a custom validation message; empty clears it.
 * @method provision(provision) - Replaces the choices with ones built from data:
 * `{ items, render(element, item), isDivider(item) }`. Items with nested `items` make
 * the select a nested menu whose submenus are created when first opened.
 * @event ltc-show - Emitted when the list opens.
 * @event ltc-hide - Emitted when the list closes.
 * @event input - Emitted when the user chooses, removes, or clears a value.
 * @event change - Emitted after `input` when the user chooses, removes, or clears a
 * value.
 * @event ltc-clear - Emitted when the user clears the value with the clear button.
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
