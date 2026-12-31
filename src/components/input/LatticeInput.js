import InputPresenter from './InputPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Input
 * @tag ltc-input
 * @description Inputs collect data from the user.
 * To build a label from other elements, wrap the input in a native label element;
 * keep buttons and links outside it.
 * @usage Write a native `input` as a direct child to use it as the control. Its own
 * attributes win over the ones the input forwards, so every native attribute works on it,
 * including virtual keyboard hints such as `inputmode` and `enterkeyhint`. The native
 * input inherits `spellcheck` from the host.
 * @accessibility Wraps a native input associated with its label and linked to `help-text`
 * via `aria-describedby`. The clear button is localized and outside the tab order so
 * keyboard users can clear text directly. The password toggle is a localized button in
 * the tab order that reports its state with `aria-pressed`. Always provide a `label`
 * attribute, slot, or wrapping native label.
 *
 * @slot label - The input's label. Use the label attribute for plain text.
 * @slot prefix - Content to display inside the input before the editable area.
 * @slot suffix - Content to display inside the input after the editable area.
 * @slot help-text - The input's help text.
 * @slot clear-icon - An icon shown in the clear button instead of the default one.
 * @slot show-password-icon - An icon shown in the password toggle while the password is
 * visible.
 * @slot hide-password-icon - An icon shown in the password toggle while the password is
 * hidden.
 *
 * @prop {string|null} label - The input's label text.
 * @prop {string} [variant=standard] - The input's style variant.
 * @values variant: standard, filled
 * @prop {string} [size=medium] - The input's size.
 * @values size: small, medium, large
 * @prop {string} [labelPosition=top] - The label's position relative to the input.
 * @values labelPosition: top, start
 * @prop {boolean} [disabled=false] - Disables the input.
 * @prop {boolean} [pill=false] - Draws the input with fully rounded ends.
 * @prop {boolean} [clearable=false] - Adds a clear button when the input has content.
 * @prop {boolean} [passwordToggle=false] - Adds a button that shows or hides the
 * password. Only applies when `type` is `password`.
 * @prop {boolean} [passwordVisible=false] - Shows the password as plain text. Only
 * applies when `type` is `password`, and turns off when the input's form submits.
 * @prop {boolean} [noSpinButtons=false] - Hides the browser's increment and decrement
 * buttons on number inputs.
 * @prop {string|null} autocomplete - Provides an autocomplete hint to the browser.
 * @prop {boolean} [autofocus=false] - Focuses the input when the page loads.
 * @prop {string|null} max - The maximum value accepted by the input.
 * @prop {number|null} maxlength - The maximum number of characters accepted by the input.
 * @prop {string|null} min - The minimum value accepted by the input.
 * @prop {number|null} minlength - The minimum number of characters accepted by the input.
 * @prop {string|null} name - The stable field name used for form submission and autofill.
 * @prop {string|null} pattern - A regular expression that the input's value must match.
 * @prop {string|null} placeholder - Placeholder text displayed when the input is empty.
 * @prop {boolean} [readonly=false] - Prevents the input's value from being edited.
 * @prop {boolean} [required=false] - Marks the input as required.
 * @prop {string|null} step - The interval between valid numeric values.
 * @prop {string} [type=text] - The type of the underlying native input.
 * @values type: date, datetime-local, email, number, password, search, tel, text, time,
 * url
 * @prop {string} value - The current value of the input.
 * @prop {string} defaultValue - The value a form reset restores.
 * @prop {Date|null} valueAsDate - The value as a `Date` for date and time inputs, or
 * `null` when it can't be converted. Other input types throw when it is set.
 * @prop {number} valueAsNumber - The value as a number, or `NaN` when it can't be
 * converted.
 *
 * @prop {HTMLInputElement} control - The native input element, read-only.
 * @prop {HTMLFormElement|null} form - The form the input belongs to. Set it, or the
 * `form` attribute, to a form's id to join a form elsewhere in the document.
 * @prop {ValidityState} validity - The input's validity states, read-only.
 * @prop {string} validationMessage - The message shown when the input is invalid,
 * read-only.
 * @prop {boolean} willValidate - Whether the input takes part in form validation,
 * read-only.
 * @method focus(options?: FocusOptions): void - Sets focus on the input.
 * @method blur(): void - Removes focus from the input.
 * @method select(): void - Selects all the text in the input.
 * @method setSelectionRange(start: number, end: number, direction?: 'forward' |
 * 'backward' | 'none'): void - Sets the start and end positions of the text selection
 * (0-based).
 * @method setRangeText(replacement: string, start?: number, end?: number, mode?:
 * SelectionMode): void - Replaces a range of text with a new string.
 * @method stepUp(count?: number): void - Increments the value of a numeric input type by
 * the value of the step attribute.
 * @method stepDown(count?: number): void - Decrements the value of a numeric input type
 * by the value of the step attribute.
 * @method showPicker(): void - Displays the browser picker for an input element if
 * supported.
 * @method checkValidity(): boolean - Returns whether the input satisfies its
 * constraints.
 * @method reportValidity(): boolean - Checks validity and shows the browser's message if
 * invalid.
 * @method setCustomValidity(message: string): void - Sets a custom validation message;
 * empty clears it.
 * @event input - The native event, emitted as the user changes the input's value.
 * @event change - The native event, emitted when the user commits a change to the
 * input's value.
 * @event ltc-clear - Emitted when the clear button empties the input, before the `input`
 * and `change` events it also fires.
 */
class LatticeInput extends LatticeComponent.present(InputPresenter) {
    static defaultTagName = 'ltc-input';
}

export default LatticeInput;
