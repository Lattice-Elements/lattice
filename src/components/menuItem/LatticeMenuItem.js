import LatticeComponent from '../../core/LatticeComponent.js';
import MenuItemPresenter from './MenuItemPresenter.js';

export default class LatticeMenuItem extends LatticeComponent.present({
    accessors: [...MenuItemPresenter.properties],
}) {
    static get observedAttributes() { return MenuItemPresenter.properties; }

    constructor() {
        super();
        this.presenter = new MenuItemPresenter(this);
    }
}
