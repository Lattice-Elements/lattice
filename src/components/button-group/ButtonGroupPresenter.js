import ComponentPresenter from '../../core/ComponentPresenter.js';
import { Label } from '../../mixins/properties.js';
import styles from './buttonGroup.css';

export default class ButtonGroupPresenter extends ComponentPresenter.with(
    Label,
) {
    static styles = styles;

    constructor(host) {
        super(host);
        this.watch('label', () => {
            if (this.label == null)
                this.host.removeAttribute('aria-label');
            else
                this.host.setAttribute('aria-label', this.label);
        });
    }
};
