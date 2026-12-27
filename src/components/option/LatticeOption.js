import LatticeComponent from '../../core/LatticeComponent.js';
import OptionPresenter from './OptionPresenter.js';

/*
 * @name Option
 * @tag ltc-option
 * @description Options are the choices inside a select. They share their layout,
 * slots, and behavior with menu items, but are announced as options and use
 * `selected` instead of `checked`.
 * @accessibility Exposes `role="option"` and maintains `aria-selected` and
 * `aria-disabled` inside its parent `ltc-select` listbox.
 *
 * @slot prefix - Content rendered before the option's label.
 * @default-slot body - The option's label.
 * @slot suffix - Content rendered after the option's label.
 *
 * @prop {string} text - The option's label text without prefix or suffix. Set it to
 * change the label after the option is built.
 * @prop {boolean} [current=false] - Highlights the option that keyboard actions apply
 * to. Selects manage it while open.
 * @prop {boolean} [disabled=false] - Disables the option.
 * @prop {boolean} [selected=false] - Draws the option as selected.
 * @prop {string|null} value - The value associated with the option.
 *
 * @method getTextLabel(): string - Returns the option's label text, like `text`.
 * @event {{ item: LatticeOption }} ltc-select - Emitted when the user chooses the
 * option.
 */
class LatticeOption extends LatticeComponent.present(OptionPresenter) {
    static defaultTagName = 'ltc-option';
    static isOption = true;
}

export default LatticeOption;
