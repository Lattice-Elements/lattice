import ComponentPresenter from '../../core/ComponentPresenter.js';
import { Vertical } from '../../mixins/properties.js';
import styles from './divider.css';

export default class DividerPresenter extends ComponentPresenter.with(
    Vertical,
) {
    static styles = styles;

    constructor(root) {
        super(root);
        this.watch('vertical', () => {
            const orientation = this.vertical ? 'vertical' : 'horizontal';
            this.root.setAttribute('aria-orientation', orientation);
        });
    }
}
