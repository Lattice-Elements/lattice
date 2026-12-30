import ProgressBarPresenter from './ProgressBarPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Progress Bar
 * @tag ltc-progress-bar
 * @description Progress bars show the completion percentage (0 to 100) or indeterminate
 * status of an ongoing operation. Optional label text inside the bar stays centered and
 * readable at any value.
 * @usage Set `variant="ring"` to draw a circular progress ring. Its size and track width
 * come from the `--ltc-progress-bar-size` and `--ltc-progress-bar-track-width` custom
 * properties.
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
 * @prop {string} [variant=bar] - Draws the progress as a horizontal bar or as a ring.
 * @values variant: bar, ring
 */
class LatticeProgressBar extends LatticeComponent.present(ProgressBarPresenter) {
    static defaultTagName = 'ltc-progress-bar';
}

export default LatticeProgressBar;
