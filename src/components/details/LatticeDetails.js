import LatticeComponent from '../../core/LatticeComponent.js';
import DetailsPresenter from './DetailsPresenter.js';
import LatticeIcon from '../icon/LatticeIcon.js';

/*
 * @name Details
 * @tag ltc-details
 * @description Details hide supplementary content behind an expandable summary.
 *
 * @slot summary - The clickable summary shown when the details are collapsed. Use the
 * summary attribute for plain text.
 * @default-slot body - The content revealed when the details are open.
 *
 * @prop {boolean} [disabled=false] - Disables the details.
 * @prop {boolean} [open=false] - Expands the details.
 * @prop {string} name - The name of the underlying native details control.
 * @prop {string} summary - The summary text, used when no summary slot is given.
 *
 * @method show() - Opens the details.
 * @method hide() - Closes the details.
 * @method click() - Simulates a click on the details.
 * @method focus(options) - Sets focus on the details.
 * @method blur() - Removes focus from the details.
 */
class LatticeDetails extends LatticeComponent.present(DetailsPresenter) {
    static defaultTagName = 'ltc-details';
    static dependencies = [LatticeIcon];
}

export default LatticeDetails;
