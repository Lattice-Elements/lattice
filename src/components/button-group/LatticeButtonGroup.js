import LatticeComponent from '../../core/LatticeComponent.js';
import ButtonGroupPresenter from './ButtonGroupPresenter.js';

/*
 * @name Button group
 * @tag ltc-button-group
 * @description Button groups visually join related buttons.
 *
 * @prop {string|null} label - An accessible label for the button group.
 */
class LatticeButtonGroup extends LatticeComponent.present(ButtonGroupPresenter) {
    static defaultTagName = 'ltc-button-group';
}

export default LatticeButtonGroup;
