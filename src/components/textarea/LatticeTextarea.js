import TextareaPresenter from './TextareaPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Textarea
 * @tag ltc-textarea
 * @description Textareas collect multi-line text from the user.
 * To build a label from other elements, wrap the textarea in a native label element;
 * keep buttons and links outside it.
 * @usage Write a native `textarea` as a direct child to use it as the control. Its
 * content is the default value, and its own attributes win over the forwarded ones.
 * @accessibility Wraps a native textarea associated with its label and linked to
 * `help-text` via `aria-describedby`. Always provide a `label` attribute, slot, or
 * wrapping native label.
 *
 * @slot label - The textarea's label. Use the label attribute for plain text.
 * @slot help-text - The textarea's help text.
 *
 * @prop {string|null} label - The textarea's label text.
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
 * @prop {string|null} autocapitalize - Controls automatic capitalization while editing.
 * @values autocapitalize: none, sentences, words, characters
 * @prop {string|null} autocomplete - Provides an autocomplete hint to the browser.
 * @prop {string|null} autocorrect - Controls automatic spelling correction while editing.
 * @values autocorrect: on, off
 * @prop {boolean} [autofocus=false] - Focuses the textarea when the page loads.
 * @prop {string|null} enterkeyhint - Hints at the action label to display on a virtual
 * keyboard's enter key.
 * @values enterkeyhint: enter, done, go, next, previous, search, send
 * @prop {string|null} inputmode - Hints at the type of virtual keyboard to display.
 * @values inputmode: none, text, decimal, numeric, tel, search, email, url
 * @prop {number|null} maxlength - The maximum number of characters accepted by the
 * textarea.
 * @prop {number|null} minlength - The minimum number of characters accepted by the
 * textarea.
 * @prop {string|null} name - The stable field name used for form submission and autofill.
 * @prop {string|null} placeholder - Placeholder text displayed when the textarea is
 * empty.
 * @prop {boolean} [readonly=false] - Prevents the textarea's value from being edited.
 * @prop {boolean} [required=false] - Marks the textarea as required.
 * @prop {boolean} [spellcheck=true] - Whether the browser checks the textarea's
 * spelling.
 * @prop {string} value - The current value of the textarea. The value attribute sets
 * the default value that a form reset restores.
 * @prop {string} defaultValue - The value a form reset restores.
 *
 * @prop {HTMLTextAreaElement} control - The native textarea element, read-only.
 * @prop {HTMLFormElement|null} form - The form the textarea belongs to. Set it, or the
 * `form` attribute, to a form's id to join a form elsewhere in the document.
 * @prop {ValidityState} validity - The textarea's validity states, read-only.
 * @prop {string} validationMessage - The message shown when the textarea is invalid,
 * read-only.
 * @prop {boolean} willValidate - Whether the textarea takes part in form validation,
 * read-only.
 * @method focus(options?: FocusOptions): void - Sets focus on the textarea.
 * @method blur(): void - Removes focus from the textarea.
 * @method select(): void - Selects all the text in the textarea.
 * @method setSelectionRange(start: number, end: number, direction?: 'forward' |
 * 'backward' | 'none'): void - Sets the start and end positions of the text selection
 * (0-based).
 * @method setRangeText(replacement: string, start?: number, end?: number, mode?:
 * SelectionMode): void - Replaces a range of text with a new string.
 * @method checkValidity(): boolean - Returns whether the textarea satisfies its
 * constraints.
 * @method reportValidity(): boolean - Checks validity and shows the browser's message if
 * invalid.
 * @method setCustomValidity(message: string): void - Sets a custom validation message;
 * empty clears it.
 * @event input - The native event, emitted as the user changes the textarea's value.
 * @event change - The native event, emitted when the user commits a change to the
 * textarea's value.
 */
class LatticeTextarea extends LatticeComponent.present(TextareaPresenter) {
    static defaultTagName = 'ltc-textarea';
}

export default LatticeTextarea;
