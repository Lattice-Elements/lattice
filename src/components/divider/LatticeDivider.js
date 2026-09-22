import LatticeComponent from '../../core/LatticeComponent.js';
import DividerPresenter from './DividerPresenter.js';

export default class LatticeDivider extends LatticeComponent.present({
    accessors: [...DividerPresenter.properties]
}) {
    static get observedAttributes() { return DividerPresenter.properties; }

    constructor() {
        super();
        this.presenter = new DividerPresenter(this);
    }
}
