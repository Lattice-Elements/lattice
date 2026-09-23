import LatticeComponent from '../../core/LatticeComponent.js';
import CardPresenter from './CardPresenter.js';

export default class LatticeCard extends LatticeComponent.present({
    accessors: [...CardPresenter.properties]
}) {
    static get observedAttributes() { return CardPresenter.properties; }

    constructor() {
        super();
        this.presenter = new CardPresenter(this);
    }
}
