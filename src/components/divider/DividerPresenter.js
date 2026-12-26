import ComponentPresenter from '../../core/ComponentPresenter.js';
import { Vertical } from '../../mixins/properties.js';
import styles from './divider.css';

export default class DividerPresenter extends ComponentPresenter.with(
    Vertical,
) {
    static marker = 'ltc-divider';
    static styles = styles;

    constructor(host) {
        super(host);
        this.watch('vertical', () => {
            const orientation = this.vertical ? 'vertical' : 'horizontal';
            this.host.setAttribute('aria-orientation', orientation);
        });
    }
}
