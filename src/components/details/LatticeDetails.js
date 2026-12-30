import LatticeComponent from '../../core/LatticeComponent.js';
import DetailsPresenter from './DetailsPresenter.js';
import LatticeIcon from '../icon/LatticeIcon.js';

/*
 * @name Details
 * @tag ltc-details
 * @description Details hide supplementary content behind an expandable summary.
 * @usage Write a native `details` element, with its `summary`, as a direct child to use
 * it as the control, so the disclosure works before Lattice loads. Its content fills the
 * body, and its own attributes win over the forwarded ones.
 * @accessibility Built on native details and summary elements for built-in disclosure
 * semantics and Enter/Space toggling. When `disabled` is set, reflects
 * `aria-disabled="true"` on the summary and prevents toggling.
 *
 * @slot summary - The clickable summary shown when the details are collapsed. Use the
 * summary attribute for plain text.
 * @default-slot body - The content revealed when the details are open.
 * @slot expand-icon - An icon shown instead of the chevron while the details are closed.
 * @slot collapse-icon - An icon shown instead of the chevron while the details are open.
 *
 * @prop {boolean} [disabled=false] - Disables the details.
 * @prop {boolean} [open=false] - Expands the details.
 * @prop {string|null} name - The name of the underlying native details control.
 * @prop {string|null} summary - The summary text, used when no summary slot is given.
 *
 * @method show(): void - Opens the details.
 * @method hide(): void - Closes the details.
 * @method click(): void - Simulates a click on the details.
 * @method focus(options?: FocusOptions): void - Sets focus on the details.
 * @method blur(): void - Removes focus from the details.
 * @event ltc-show - Emitted when the details open.
 * @event ltc-after-show - Emitted after the details open and its animations finish.
 * @event ltc-hide - Emitted when the details close.
 * @event ltc-after-hide - Emitted after the details close and its animations finish.
 */
class LatticeDetails extends LatticeComponent.present(DetailsPresenter) {
    static defaultTagName = 'ltc-details';
    static dependencies = [LatticeIcon];
}

export default LatticeDetails;
