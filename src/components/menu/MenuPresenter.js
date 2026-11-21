import ComponentPresenter from '../../core/ComponentPresenter.js';
import styles from './menu.css';

export default class MenuPresenter extends ComponentPresenter {
    static styles = styles;

    build() {
        if (this.state.built) return;
        this.host.setAttribute('role', 'menu');
    }
}
