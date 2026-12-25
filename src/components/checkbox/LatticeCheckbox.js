import LatticeComponent from '../../core/LatticeComponent.js';
import CheckboxPresenter from './CheckboxPresenter.js';
import LatticeIcon from '../icon/LatticeIcon.js';

/*
 * @name Checkbox
 * @tag ltc-checkbox
 * @description Checkboxes let users toggle an option between checked and unchecked
 * states. Set `variant="switch"` to draw the checkbox as an on/off switch; it keeps
 * the same properties, events, and form behavior.
 *
 * @default-slot body - The checkbox's label.
 * @slot help-text - Supplementary help text displayed with the checkbox.
 *
 * @prop {boolean} [checked=false] - Sets whether the checkbox is checked.
 * @prop {boolean} [defaultChecked=false] - Sets the state restored by form resets.
 * @prop {boolean} [disabled=false] - Disables the checkbox.
 * @prop {boolean} [indeterminate=false] - Draws the checkbox in an indeterminate state.
 * Switches have no indeterminate state and ignore it.
 * @prop {string} name - The name of the checkbox used for form submission.
 * @prop {boolean} [required=false] - Marks the checkbox as required.
 * @prop {string} [size=medium] - The checkbox's size.
 * @values size: small, medium, large
 * @prop {string} [value=on] - The value submitted when the checkbox is checked.
 * @prop {string} variant - Draws the checkbox as a switch instead of a box.
 * @values variant: switch
 * @method click() - Simulates a click on the checkbox.
 * @method focus(options) - Sets focus on the checkbox.
 * @method blur() - Removes focus from the checkbox.
 * @method checkValidity() - Returns whether the checkbox satisfies its constraints.
 * @method reportValidity() - Checks the checkbox's constraints and reports a problem
 * to the user.
 * @method setCustomValidity(message) - Sets a custom validation message; an empty
 * string clears it.
 */
class LatticeCheckbox extends LatticeComponent.present(CheckboxPresenter) {
    static defaultTagName = 'ltc-checkbox';
    static dependencies = [LatticeIcon];
}

export default LatticeCheckbox;
