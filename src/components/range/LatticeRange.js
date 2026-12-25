import RangePresenter from './RangePresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Range
 * @tag ltc-range
 * @description Ranges let the user select a single value within a range using a slider.
 * To build a label from other elements, wrap the range in a native label element;
 * keep buttons and links outside it.
 *
 * @slot label - The range's label. Use the label attribute for plain text.
 * @slot reference - Reference labels to show below the slider, spread evenly from start
 * to end.
 * @slot help-text - The range's help text.
 *
 * @prop {string} label - The range's label text.
 * @prop {number} [value=0] - The current value of the range. The value attribute sets
 * the default value that a form reset restores.
 * @prop {number} [min=0] - The minimum value of the range.
 * @prop {number} [max=100] - The maximum value of the range.
 * @prop {number} [step=1] - The interval between values the range can take.
 * @prop {string} name - The field name used for form submission.
 * @prop {boolean} [disabled=false] - Disables the range.
 * @prop {string} [tooltip=top] - Where the value tooltip appears while the range is
 * dragged or focused with the keyboard.
 * @values tooltip: top, bottom, none
 * @prop {function} tooltipFormatter - Formats the value shown in the tooltip. Receives
 * the value and returns a string.
 * @prop {string} [size=medium] - The range's size.
 * @values size: small, medium, large
 * @prop {string} [labelPosition=top] - The label's position relative to the range.
 * @values labelPosition: top, start
 *
 * @method focus(options) - Sets focus on the range.
 * @method blur() - Removes focus from the range.
 * @method stepUp() - Increases the value by the step.
 * @method stepDown() - Decreases the value by the step.
 * @method checkValidity() - Returns whether the range satisfies its constraints.
 * @method reportValidity() - Checks the range's constraints and reports a problem
 * to the user.
 * @method setCustomValidity(message) - Sets a custom validation message; an empty
 * string clears it.
 */
class LatticeRange extends LatticeComponent.present(RangePresenter) {
    static defaultTagName = 'ltc-range';
}

export default LatticeRange;
