import IconPresenter from './IconPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

export default class LatticeIcon extends LatticeComponent.present({
    accessors: [...IconPresenter.properties],
}) {
    static get observedAttributes() { return IconPresenter.properties; }

    constructor() {
        super();
        this.presenter = new IconPresenter(this);
    }
}
