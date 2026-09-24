import LatticeComponent from '../../core/LatticeComponent.js';
import CheckboxPresenter from './CheckboxPresenter.js';

export default class LatticeCheckbox extends LatticeComponent.present({
    accessors: [...CheckboxPresenter.properties]
}) {
    static get observedAttributes() { return CheckboxPresenter.properties; }

    constructor() {
        super();
        this.presenter = new CheckboxPresenter(this);
    }
}
