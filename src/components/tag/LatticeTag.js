import LatticeComponent from '../../core/LatticeComponent.js';
import TagPresenter from './TagPresenter.js';
import LatticeButton from '../button/LatticeButton.js';
import LatticeIcon from '../icon/LatticeIcon.js';

/**
 * @name Tag
 * @tag ltc-tag
 * @description Tags label items, such as keywords or selected values. A removable tag
 * shows a remove button.
 * @accessibility Static tags render inline text. Removable tags include a native
 * `<button>` with a localized remove label (`aria-label`) that can be activated with
 * `Enter` or `Space`.
 *
 * @slot prefix - An icon, image, or icon button before the label.
 * @default-slot body - The tag's label.
 *
 * @prop {string} text - The tag's label text. Set it to change the label after the
 * tag is built; setting `textContent` would remove the elements the tag generates.
 * @prop {string} [color=neutral] - The tag's color.
 * @values color: neutral, primary, success, warning, danger
 * @prop {string} [variant=filled-outline] - The tag's fill style.
 * @values variant: filled-outline, filled, outline, accent
 * @prop {string} [size=medium] - The tag's size.
 * @values size: small, medium, large
 * @prop {boolean} [pill=false] - Rounds the tag's ends.
 * @prop {boolean} [removable=false] - Shows a remove button.
 * @event ltc-remove - Emitted when the user clicks the remove button. The tag stays
 * until you remove it.
 */
class LatticeTag extends LatticeComponent.present(TagPresenter) {
    static defaultTagName = 'ltc-tag';
    static dependencies = [LatticeButton, LatticeIcon];
}

export default LatticeTag;
