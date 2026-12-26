import ComponentPresenter from '../../core/ComponentPresenter.js';
import { writeAttribute } from '../../core/shared.js';
import { Label } from '../../mixins/properties.js';
import styles from './buttonGroup.css';

export default class ButtonGroupPresenter extends ComponentPresenter.with(
    Label,
) {
    static marker = 'ltc-button-group';
    static styles = styles;

    constructor(host) {
        super(host);
        this.watch('label', () => {
            writeAttribute(this.host, 'aria-label', this.label);
        });
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'group');
    }
};
