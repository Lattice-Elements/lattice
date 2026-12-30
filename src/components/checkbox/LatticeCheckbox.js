import LatticeComponent from '../../core/LatticeComponent.js';
import CheckboxPresenter from './CheckboxPresenter.js';
import LatticeIcon from '../icon/LatticeIcon.js';

/*
 * @name Checkbox
 * @tag ltc-checkbox
 * @description Checkboxes let users toggle an option between checked and unchecked
 * states. Set `variant="switch"` to draw the checkbox as an on/off switch; it keeps
 * the same properties, events, and form behavior.
 * @usage Write a native checkbox `input` as a direct child to use it as the control.
 * The remaining content becomes the label, and the input's own attributes win over the
 * forwarded ones.
 * @accessibility Wraps a native checkbox input inside a label, adding `role="switch"`
 * when `variant="switch"` is set and linking `help-text` with `aria-describedby`. Toggles
 * with Space and participates in native form validation.
 *
 * @default-slot body - The checkbox's label.
 * @slot help-text - Supplementary help text displayed with the checkbox.
 *
 * @prop {boolean} [checked=false] - Sets whether the checkbox is checked.
 * @prop {boolean} [defaultChecked=false] - Sets the state restored by form resets.
 * @prop {boolean} [disabled=false] - Disables the checkbox.
 * @prop {boolean} [indeterminate=false] - Draws the checkbox in an indeterminate state.
 * Switches have no indeterminate state and ignore it.
 * @prop {string|null} name - The name of the checkbox used for form submission.
 * @prop {boolean} [required=false] - Marks the checkbox as required.
 * @prop {string} [size=medium] - The checkbox's size.
 * @values size: small, medium, large
 * @prop {string} [value=on] - The value submitted when the checkbox is checked.
 * @prop {string|null} variant - Draws the checkbox as a switch instead of a box.
 * @values variant: switch
 * @prop {HTMLInputElement} control - The native checkbox input element, read-only.
 * @prop {HTMLFormElement|null} form - The form the checkbox belongs to. Set it, or the
 * `form` attribute, to a form's id to join a form elsewhere in the document.
 * @prop {ValidityState} validity - The checkbox's validity states, read-only.
 * @prop {string} validationMessage - The message shown when the checkbox is invalid,
 * read-only.
 * @prop {boolean} willValidate - Whether the checkbox takes part in form validation,
 * read-only.
 * @method click(): void - Simulates a click on the checkbox.
 * @method focus(options?: FocusOptions): void - Sets focus on the checkbox.
 * @method blur(): void - Removes focus from the checkbox.
 * @method checkValidity(): boolean - Returns whether the checkbox satisfies its
 * constraints.
 * @method reportValidity(): boolean - Checks validity and shows the browser's message if
 * invalid.
 * @method setCustomValidity(message: string): void - Sets a custom validation message;
 * empty clears it.
 * @event input - The native event, emitted when the user checks or unchecks the
 * checkbox.
 * @event change - The native event, emitted when the user checks or unchecks the
 * checkbox.
 */
class LatticeCheckbox extends LatticeComponent.present(CheckboxPresenter) {
    static defaultTagName = 'ltc-checkbox';
    static dependencies = [LatticeIcon];
}

export default LatticeCheckbox;
