import LatticeComponent from '../../core/LatticeComponent.js';
import ButtonGroupPresenter from './ButtonGroupPresenter.js';

/*
 * @name Button Group
 * @tag ltc-button-group
 * @description Button groups visually join related buttons.
 * @accessibility Sets `role="group"` on the host and forwards `label` to `aria-label`.
 * Provide a `label` whenever the group's shared purpose is not obvious from surrounding
 * headings.
 *
 * @prop {string|null} label - An accessible label for the button group.
 */
class LatticeButtonGroup extends LatticeComponent.present(ButtonGroupPresenter) {
    static defaultTagName = 'ltc-button-group';
}

export default LatticeButtonGroup;
