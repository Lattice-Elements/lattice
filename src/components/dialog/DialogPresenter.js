import ModalPresenter from './ModalPresenter.js';
import styles from './dialog.css';

export default class DialogPresenter extends ModalPresenter {
    static marker = 'ltc-dialog';
    static styles = styles;
}
