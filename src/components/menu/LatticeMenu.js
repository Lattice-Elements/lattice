import LatticeComponent from '../../core/LatticeComponent.js';
import MenuPresenter from './MenuPresenter.js';

export default class LatticeMenu extends LatticeComponent {
    constructor() {
        super();
        this.presenter = new MenuPresenter(this);
    }
}
