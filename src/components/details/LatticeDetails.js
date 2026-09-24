import LatticeComponent from '../../core/LatticeComponent.js';
import DetailsPresenter from './DetailsPresenter.js';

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
