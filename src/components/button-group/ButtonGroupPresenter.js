import ComponentPresenter from '../../core/ComponentPresenter.js';
import { Label } from '../../mixins/properties.js';
import styles from './buttonGroup.css';

export default class ButtonGroupPresenter extends ComponentPresenter.with(
    Label,
) {
    static styles = styles;

    constructor(root) {
        super(root);
        this.watch('label', () => {
            if (this.label == null)
                this.root.removeAttribute('aria-label');
            else
                this.root.setAttribute('aria-label', this.label);
        });
    }
};
