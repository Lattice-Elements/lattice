import RangePresenter from './RangePresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Range
 * @tag ltc-range
 * @description Ranges let the user select a single value within a range using a slider.
 * To build a label from other elements, wrap the range in a native label element;
 * keep buttons and links outside it.
 * @usage Write a native range `input` as a direct child to use it as the control, for
 * example to connect a `list` of ticks. Its own attributes win over the forwarded ones.
 * @accessibility Wraps a native range input linked to its label and `help-text` via
 * `aria-describedby`. The visual value tooltip is marked `aria-hidden="true"` to avoid
 * duplicate announcements alongside the native slider value. Always provide a `label`.
 *
 * @slot label - The range's label. Use the label attribute for plain text.
 * @slot reference - Reference labels to show below the slider, spread evenly from start
 * to end.
 * @slot help-text - The range's help text.
 *
 * @prop {string|null} label - The range's label text.
 * @prop {number} [value=0] - The current value of the range. The value attribute sets
 * the default value that a form reset restores.
 * @prop {number} [defaultValue=0] - The value a form reset restores.
 * @prop {number} [min=0] - The minimum value of the range.
 * @prop {number} [max=100] - The maximum value of the range.
 * @prop {number} [step=1] - The interval between values the range can take.
 * @prop {string|null} name - The field name used for form submission.
 * @prop {boolean} [disabled=false] - Disables the range.
 * @prop {string} [tooltip=top] - Where the value tooltip appears while the range is
 * dragged or focused with the keyboard.
 * @values tooltip: top, bottom, none
 * @prop {(value: number) => string} tooltipFormatter - Formats the value shown in the
 * tooltip. Receives the value and returns a string.
 * @prop {string} [size=medium] - The range's size.
 * @values size: small, medium, large
 * @prop {string} [labelPosition=top] - The label's position relative to the range.
 * @values labelPosition: top, start
 *
 * @prop {HTMLInputElement} control - The native range input element, read-only.
 * @prop {HTMLFormElement|null} form - The form the range belongs to. Set it, or the
 * `form` attribute, to a form's id to join a form elsewhere in the document.
 * @prop {ValidityState} validity - The range's validity states, read-only.
 * @prop {string} validationMessage - The message shown when the range is invalid,
 * read-only.
 * @prop {boolean} willValidate - Whether the range takes part in form validation,
 * read-only.
 * @method focus(options?: FocusOptions): void - Sets focus on the range.
 * @method blur(): void - Removes focus from the range.
 * @method stepUp(count?: number): void - Increases the value by the step.
 * @method stepDown(count?: number): void - Decreases the value by the step.
 * @method checkValidity(): boolean - Returns whether the range satisfies its
 * constraints.
 * @method reportValidity(): boolean - Checks validity and shows the browser's message if
 * invalid.
 * @method setCustomValidity(message: string): void - Sets a custom validation message;
 * empty clears it.
 * @event input - The native event, emitted continuously as the user moves the thumb.
 * @event change - The native event, emitted when the user releases the thumb or commits
 * a keyboard change.
 */
class LatticeRange extends LatticeComponent.present(RangePresenter) {
    static defaultTagName = 'ltc-range';
}

export default LatticeRange;
