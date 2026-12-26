import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeRadio from '../radio/LatticeRadio.js';
import RadioGroupPresenter from './RadioGroupPresenter.js';

/**
 * @name Radio Group
 * @tag ltc-radio-group
 * @description Radio groups let users choose one value from a set of `ltc-radio`
 * choices. The radios wrap native inputs that share one name, so arrow keys, form
 * submission, and validation work like native radios.
 *
 * @slot label - The group's label. Alternatively, use the `label` attribute.
 * @default-slot body - The `ltc-radio` choices.
 * @slot help-text - Text that describes how to use the group.
 *
 * @prop {string|null} label - The group's label.
 * @prop {string|null} value - The value of the checked radio.
 * @prop {string|null} name - The name used for form submission. Outside a form, or
 * without a name, the radios use a generated name, so groups that share a name stay
 * independent.
 * @prop {boolean} [required=false] - Requires a radio to be checked before the form
 * submits.
 * @prop {boolean} [disabled=false] - Disables every radio in the group.
 * @prop {string} [size=medium] - The size of the group's label and radios.
 * @values size: small, medium, large
 * @event input - The native event from the radio the user checks. It bubbles through the
 * group.
 * @event change - The native event from the radio the user checks. It bubbles through
 * the group.
 */
class LatticeRadioGroup extends LatticeComponent.present(RadioGroupPresenter) {
    static defaultTagName = 'ltc-radio-group';
    static dependencies = [LatticeRadio];
}

export default LatticeRadioGroup;
