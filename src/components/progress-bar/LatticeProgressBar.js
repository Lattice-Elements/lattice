import ProgressBarPresenter from './ProgressBarPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Progress Bar
 * @tag ltc-progress-bar
 * @description Progress bars show the status of an ongoing operation. The value is a
 * percentage from 0 to 100; values outside that range are clamped. Text inside the
 * progress bar is shown centered across it, so it stays readable at any value.
 * @accessibility Sets `role="progressbar"` with value range attributes (omitting
 * `aria-valuenow` while `indeterminate`) and an accessible name via `aria-label`
 * (defaulting to a localized "Progress" label when `label` is omitted).
 *
 * @default-slot body - A label shown inside the progress bar, such as the percentage.
 * It is hidden while the progress bar is indeterminate.
 *
 * @prop {number} [value=0] - The current progress as a percentage, from 0 to 100.
 * @prop {boolean} [indeterminate=false] - Ignores the value and shows that the
 * operation is in progress without saying how far along it is.
 * @prop {string|null} [label=Progress] - The progress bar's name for assistive
 * technology.
 * @prop {string} [color=primary] - The indicator's color.
 * @values color: neutral, primary, success, warning, danger
 */
class LatticeProgressBar extends LatticeComponent.present(ProgressBarPresenter) {
    static defaultTagName = 'ltc-progress-bar';
}

export default LatticeProgressBar;
