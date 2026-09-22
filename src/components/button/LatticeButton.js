import ButtonPresenter from './ButtonPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

export default class LatticeButton extends LatticeComponent.present({
    accessors: [...ButtonPresenter.properties],
    methods: ['focus', 'blur', 'click'],
}) {
    static get observedAttributes() { return ButtonPresenter.properties; }

    constructor() {
        super();
        this.presenter = new ButtonPresenter(this);
    }
}
