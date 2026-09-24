import LatticeComponent from '../../core/LatticeComponent.js';
import DividerPresenter from './DividerPresenter.js';

/*
 * @name Divider
 * @tag ltc-divider
 * @description Dividers separate content along a horizontal or vertical axis.
 *
 * @prop {boolean} [vertical=false] - Draws the divider vertically.
 */

export default class LatticeDivider extends LatticeComponent.present({
    accessors: [...DividerPresenter.properties]
}) {
    static get observedAttributes() { return DividerPresenter.properties; }

    constructor() {
        super();
        this.presenter = new DividerPresenter(this);
    }
}
