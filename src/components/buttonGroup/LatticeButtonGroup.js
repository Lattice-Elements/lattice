import LatticeComponent from '../../core/LatticeComponent.js';
import ButtonGroupPresenter from './ButtonGroupPresenter.js';

export default class LatticeButtonGroup extends LatticeComponent {
    static get observedAttributes() { return ButtonGroupPresenter.properties; }

    constructor() {
        super();
        this.presenter = new ButtonGroupPresenter(this);
    }
}
