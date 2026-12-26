import InputPresenter from './InputPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Input
 * @tag ltc-input
 * @description Inputs collect data from the user.
 * To build a label from other elements, wrap the input in a native label element;
 * keep buttons and links outside it.
 *
 * @slot label - The input's label. Use the label attribute for plain text.
 * @slot prefix - Content to display inside the input before the editable area.
 * @slot suffix - Content to display inside the input after the editable area.
 * @slot help-text - The input's help text.
 *
 * @prop {string} label - The input's label text.
 * @prop {string} [variant=standard] - The input's style variant.
 * @values variant: standard, filled
 * @prop {string} [size=medium] - The input's size.
 * @values size: small, medium, large
 * @prop {string} [labelPosition=top] - The label's position relative to the input.
 * @values labelPosition: top, start
 * @prop {boolean} [disabled=false] - Disables the input.
 * @prop {boolean} [pill=false] - Draws the input with fully rounded ends.
 * @prop {boolean} [clearable=false] - Adds a clear button when the input has content.
 * @prop {string} autocapitalize - Controls automatic capitalization while editing.
 * @values autocapitalize: none, sentences, words, characters
 * @prop {string} autocomplete - Provides an autocomplete hint to the browser.
 * @prop {string} autocorrect - Controls automatic spelling correction while editing.
 * @values autocorrect: on, off
 * @prop {boolean} [autofocus=false] - Focuses the input when the page loads.
 * @prop {string} enterkeyhint - Hints at the action label to display on a virtual
 * keyboard's enter key.
 * @values enterkeyhint: enter, done, go, next, previous, search, send
 * @prop {string} inputmode - Hints at the type of virtual keyboard to display.
 * @values inputmode: none, text, decimal, numeric, tel, search, email, url
 * @prop {string} max - The maximum value accepted by the input.
 * @prop {number} maxlength - The maximum number of characters accepted by the input.
 * @prop {string} min - The minimum value accepted by the input.
 * @prop {number} minlength - The minimum number of characters accepted by the input.
 * @prop {string} name - The stable field name used for form submission and autofill.
 * @prop {string} pattern - A regular expression that the input's value must match.
 * @prop {string} placeholder - Placeholder text displayed when the input is empty.
 * @prop {boolean} [readonly=false] - Prevents the input's value from being edited.
 * @prop {boolean} [required=false] - Marks the input as required.
 * @prop {string} step - The interval between valid numeric values.
 * @prop {string} [type=text] - The type of the underlying native input.
 * @values type: date, datetime-local, email, number, password, search, tel, text, time,
 * url
 * @prop {string} value - The current value of the input.
 *
 * @prop {HTMLInputElement} control - The native input element, read-only.
 * Use it for native APIs such as setCustomValidity(), checkValidity(), reportValidity(),
 * and form.
 * @method focus(options) - Sets focus on the input.
 * @method blur() - Removes focus from the input.
 * @method select() - Selects all the text in the input.
 * @method setSelectionRange() - Sets the start and end positions of the text selection
 * (0-based).
 * @method setRangeText() - Replaces a range of text with a new string.
 * @method stepUp() - Increments the value of a numeric input type by the value of the
 * step attribute.
 * @method stepDown() - Decrements the value of a numeric input type by the value of the
 * step attribute.
 * @method showPicker() - Displays the browser picker for an input element if supported.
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
