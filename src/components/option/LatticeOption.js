import LatticeComponent from '../../core/LatticeComponent.js';
import OptionPresenter from './OptionPresenter.js';

/*
 * @name Option
 * @tag ltc-option
 * @description Options define the selectable items within various form controls such as
 * select.
 *
 * @slot prefix - Content rendered before the option's label.
 * @default-slot body - The item's label.
 * @slot suffix - Content rendered after the option's label.
 *
 * @prop {boolean} [disabled=false] - Disables the item.
 * @prop {string} value - The value associated with the item.
 */
class LatticeOption extends LatticeComponent.present(OptionPresenter) {
    static defaultTagName = 'ltc-option';
}

export default LatticeOption;
