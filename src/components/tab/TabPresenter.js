import ComponentPresenter from '../../core/ComponentPresenter.js';
import { Active, Disabled, Value } from '../../mixins/properties.js';
import styles from './tab.css';

export default class TabPresenter extends ComponentPresenter.with(
    Active,
    Disabled,
    Value,
) {
    static styles = styles;

    constructor(host) {
        super(host);
        this.watch('active', () => this.updateAriaSelected());
        this.watch('disabled', () => this.updateAriaDisabled());
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'tab');
        this.updateAriaSelected();
        this.updateAriaDisabled();
    }

    updateAriaSelected() {
        this.host.setAttribute('aria-selected', String(this.active));
    }

    updateAriaDisabled() {
        this.host.setAttribute('aria-disabled', String(this.disabled));
    }
}
