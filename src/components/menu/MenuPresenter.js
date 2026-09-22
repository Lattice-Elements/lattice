import ComponentPresenter from '../../core/ComponentPresenter.js';

export default class MenuPresenter extends ComponentPresenter {
    build() {
        if (this.state.built) return;
        this.root.setAttribute('role', 'menu');
    }
}
