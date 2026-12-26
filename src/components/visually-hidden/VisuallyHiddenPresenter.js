import ComponentPresenter from '../../core/ComponentPresenter.js';
import styles from './visually-hidden.css';

export default class VisuallyHiddenPresenter extends ComponentPresenter {
    static marker = 'ltc-visually-hidden';
    static styles = styles;
}
