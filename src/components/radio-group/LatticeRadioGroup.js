import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeRadio from '../radio/LatticeRadio.js';
import RadioGroupPresenter from './RadioGroupPresenter.js';

/**
 * @name Radio Group
 * @tag ltc-radio-group
 * @description Radio groups let users choose one value from a set of `ltc-radio`
 * choices. The radios wrap native inputs that share one name, so arrow keys, form
 * submission, and validation work like native radios.
 * @accessibility Sets `role="radiogroup"` linked to its label via `aria-labelledby` and
 * to `help-text` via `aria-describedby`. Native radio inputs handle arrow key movement,
 * Space selection, and form validation. Provide a `label` attribute or slot.
 *
 * @slot label - The group's label. Alternatively, use the `label` attribute.
 * @default-slot body - The `ltc-radio` choices.
 * @slot help-text - Text that describes how to use the group.
 *
 * @prop {string|null} label - The group's label.
 * @prop {string|null} value - The value of the checked radio.
 * @prop {string|null} name - The name used for form submission. Outside a form, or
 * without a name, the radios use a generated name, so groups that share a name stay
 * independent.
 * @prop {boolean} [required=false] - Requires a radio to be checked before the form
 * submits.
 * @prop {boolean} [disabled=false] - Disables every radio in the group.
 * @prop {string} [size=medium] - The size of the group's label and radios.
 * @values size: small, medium, large
 * @prop {HTMLFormElement|null} form - The form the radio group belongs to. Set it, or the
 * `form` attribute, to a form's id to join a form elsewhere in the document. The group
 * passes it to its radios.
 * @prop {ValidityState|null} validity - The group's validity states, read-only.
 * @prop {string} validationMessage - The message shown when the group is invalid,
 * read-only.
 * @prop {boolean} willValidate - Whether the group takes part in form validation,
 * read-only.
 * @method checkValidity(): boolean - Returns whether the group satisfies its
 * constraints.
 * @method focus(options?: FocusOptions): void - Focuses the checked radio, or the first
 * enabled radio when none is checked.
 * @method reportValidity(): boolean - Checks validity and shows the browser's message if
 * invalid.
 * @method setCustomValidity(message: string): void - Sets a custom validation message;
 * empty clears it.
 * @event input - The native event from the radio the user checks. It bubbles through the
 * group.
 * @event change - The native event from the radio the user checks. It bubbles through
 * the group.
 */
class LatticeRadioGroup extends LatticeComponent.present(RadioGroupPresenter) {
    static defaultTagName = 'ltc-radio-group';
    static dependencies = [LatticeRadio];
}

export default LatticeRadioGroup;
