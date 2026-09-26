import InputPresenter from './InputPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Input
 * @tag ltc-input
 * @description Inputs collect data from the user.
 *
 * @default-slot body - The input's label.
 * @slot prefix - Content to display inside the input before the editable area.
 * @slot suffix - Content to display inside the input after the editable area.
 * @slot help-text - The input's help text.
 *
 * @prop {string} [variant=default] - The input's style variant.
 * @values variant: default, filled
 * @prop {string} [size=medium] - The input's size.
 * @values size: small, medium, large
 * @prop {boolean} [disabled=false] - Disables the input.
 * @prop {boolean} [clearable=false] - Adds a clear button when the input has content.
 * @prop {string} name - The name of the input used for form submission.
 * @prop {string} placeholder - Placeholder text displayed when the input is empty.
 * @prop {string} [type=text] - The type of the underlying native input.
 * @values type: date, datetime-local, email, number, password, search, tel, text, time, url
 * @prop {string} value - The current value of the input.
 *
 * @method focus(options) - Sets focus on the input.
 * @method blur() - Removes focus from the input.
 * @method select() - Selects all the text in the input.
 */
class LatticeInput extends LatticeComponent.present(InputPresenter) {}

export default LatticeInput;
