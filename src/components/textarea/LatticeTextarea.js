import TextareaPresenter from './TextareaPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Textarea
 * @tag ltc-textarea
 * @description Textareas collect multi-line text from the user.
 * To build a label from other elements, wrap the textarea in a native label element;
 * keep buttons and links outside it.
 *
 * @slot label - The textarea's label. Use the label attribute for plain text.
 * @slot help-text - The textarea's help text.
 *
 * @prop {string} label - The textarea's label text.
 * @prop {string} [variant=standard] - The textarea's style variant.
 * @values variant: standard, filled
 * @prop {string} [size=medium] - The textarea's size.
 * @values size: small, medium, large
 * @prop {string} [labelPosition=top] - The label's position relative to the textarea.
 * @values labelPosition: top, start
 * @prop {number} [rows=4] - The number of visible text rows. With resize set to auto,
 * this is the minimum height.
 * @prop {string} [resize=vertical] - How the textarea can be resized. Auto grows the
 * textarea to fit its content.
 * @values resize: none, vertical, horizontal, both, auto
 * @prop {boolean} [disabled=false] - Disables the textarea.
 * @prop {string} autocapitalize - Controls automatic capitalization while editing.
 * @values autocapitalize: none, sentences, words, characters
 * @prop {string} autocomplete - Provides an autocomplete hint to the browser.
 * @prop {string} autocorrect - Controls automatic spelling correction while editing.
 * @values autocorrect: on, off
 * @prop {boolean} [autofocus=false] - Focuses the textarea when the page loads.
 * @prop {string} enterkeyhint - Hints at the action label to display on a virtual
 * keyboard's enter key.
 * @values enterkeyhint: enter, done, go, next, previous, search, send
 * @prop {string} inputmode - Hints at the type of virtual keyboard to display.
 * @values inputmode: none, text, decimal, numeric, tel, search, email, url
 * @prop {number} maxlength - The maximum number of characters accepted by the textarea.
 * @prop {number} minlength - The minimum number of characters accepted by the textarea.
 * @prop {string} name - The stable field name used for form submission and autofill.
 * @prop {string} placeholder - Placeholder text displayed when the textarea is empty.
 * @prop {boolean} [readonly=false] - Prevents the textarea's value from being edited.
 * @prop {boolean} [required=false] - Marks the textarea as required.
 * @prop {string} value - The current value of the textarea. The value attribute sets
 * the default value that a form reset restores.
 *
 * @prop {HTMLTextAreaElement} control - The native textarea element, read-only.
 * Use it for native APIs such as setCustomValidity(), checkValidity(), reportValidity(),
 * and form.
 * @method focus(options) - Sets focus on the textarea.
 * @method blur() - Removes focus from the textarea.
 * @method select() - Selects all the text in the textarea.
 * @method setSelectionRange() - Sets the start and end positions of the text selection
 * (0-based).
 * @method setRangeText() - Replaces a range of text with a new string.
 * @event input - The native event, emitted as the user changes the textarea's value.
 * @event change - The native event, emitted when the user commits a change to the
 * textarea's value.
 */
class LatticeTextarea extends LatticeComponent.present(TextareaPresenter) {
    static defaultTagName = 'ltc-textarea';
}

export default LatticeTextarea;
