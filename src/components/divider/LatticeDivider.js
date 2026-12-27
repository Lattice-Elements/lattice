import LatticeComponent from '../../core/LatticeComponent.js';
import DividerPresenter from './DividerPresenter.js';

/*
 * @name Divider
 * @tag ltc-divider
 * @description Dividers separate content along a horizontal or vertical axis.
 * @accessibility Sets `role="separator"` and keeps `aria-orientation` synchronized with
 * the `vertical` attribute.
 *
 * @prop {boolean} [vertical=false] - Draws the divider vertically.
 */
class LatticeDivider extends LatticeComponent.present(DividerPresenter) {
    static defaultTagName = 'ltc-divider';
}

export default LatticeDivider;
