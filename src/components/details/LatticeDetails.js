import LatticeComponent from '../../core/LatticeComponent.js';
import DetailsPresenter from './DetailsPresenter.js';

/*
 * @name Details
 * @tag ltc-details
 * @description Details hide supplementary content behind an expandable summary.
 *
 * @slot summary - The clickable summary shown when the details are collapsed.
 * @default-slot body - The content revealed when the details are open.
 *
 * @prop {boolean} [disabled=false] - Disables the details.
 * @prop {boolean} [open=false] - Expands the details.
 * @prop {string} name - The name of the underlying native details control.
 *
 * @method click() - Simulates a click on the details.
 * @method focus(options) - Sets focus on the details.
 * @method blur() - Removes focus from the details.
 */

export default class LatticeDetails extends LatticeComponent.present({
    accessors: [...DetailsPresenter.properties],
    methods: ['focus', 'blur', 'click'],
}) {
    static get observedAttributes() { return DetailsPresenter.properties; }

    constructor() {
        super();
        this.presenter = new DetailsPresenter(this);
    }
}
