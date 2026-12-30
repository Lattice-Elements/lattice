import LatticeComponent from '../../core/LatticeComponent.js';
import RadioPresenter from './RadioPresenter.js';

/**
 * @name Radio
 * @tag ltc-radio
 * @description Radios are the choices inside `ltc-radio-group`, wrapping native radio
 * inputs so radios sharing a name also work standalone. Set `variant="button"` to render
 * adjacent radios as a segmented button row.
 * @usage Write a native radio `input` as a direct child to use it as the control. The
 * remaining content becomes the label, and the input's own attributes win over the
 * forwarded ones.
 * @accessibility Wraps a native `<input type="radio">` inside a `<label>` so screen
 * readers announce the option name, checked state, position in set, and disabled state
 * natively.
 *
 * @slot prefix - Content displayed before the label.
 * @default-slot body - The radio's label.
 * @slot suffix - Content displayed after the label.
 *
 * @prop {string|null} value - The value the group takes when this radio is checked.
 * @prop {boolean} [checked=false] - Whether the radio is checked. Groups manage it
 * from their value.
 * @prop {boolean} [disabled=false] - Disables the radio.
 * @prop {string|null} variant - Draws the radio as a button instead of a circle.
 * @values variant: button
 * @prop {boolean} [pill=false] - Rounds the ends of a button radio.
 * @prop {string} [size=medium] - The radio's size. Radios inside a group take the
 * group's size.
 * @values size: small, medium, large
 * @prop {string|null} name - The native input's name. Groups set it for their radios.
 * @prop {boolean} [required=false] - Marks the native input as required. Groups set
 * it for their radios.
 * @prop {HTMLInputElement} control - The native radio input element, read-only.
 * @prop {HTMLFormElement|null} form - The form the radio belongs to. Set it, or the
 * `form` attribute, to a form's id to join a form elsewhere in the document.
 * @prop {ValidityState} validity - The radio's validity states, read-only.
 * @prop {string} validationMessage - The message shown when the radio is invalid,
 * read-only.
 * @prop {boolean} willValidate - Whether the radio takes part in form validation,
 * read-only.
 * @method click(): void - Checks the radio as a user's click would.
 * @method focus(options?: FocusOptions): void - Sets focus on the radio.
 * @method blur(): void - Removes focus from the radio.
 * @method checkValidity(): boolean - Returns whether the radio satisfies its
 * constraints.
 * @method reportValidity(): boolean - Checks validity and shows the browser's message if
 * invalid.
 * @method setCustomValidity(message: string): void - Sets a custom validation message;
 * empty clears it.
 * @event input - The native event, emitted when the user checks the radio.
 * @event change - The native event, emitted when the user checks the radio.
 */
class LatticeRadio extends LatticeComponent.present(RadioPresenter) {
    static defaultTagName = 'ltc-radio';
    static isRadio = true;
}

export default LatticeRadio;
