import ComponentPresenter from '../../core/ComponentPresenter.js';
import Closable from '../../mixins/Closable.js';
import Localized from '../../mixins/Localized.js';
import { Active, Disabled, Value } from '../../mixins/properties.js';
import styles from './tab.css';

export default class TabPresenter extends ComponentPresenter.with(
    Active,
    Closable,
    Disabled,
    Localized,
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

    createCloseButton() {
        const button = this.host.ownerDocument.createElement('button');
        button.type = 'button';
        button.tabIndex = -1;
        button.dataset.slot = 'close';
        this.localize(button, 'close');
        return button;
    }

    updateAriaSelected() {
        this.host.setAttribute('aria-selected', String(this.active));
    }

    updateAriaDisabled() {
        this.host.setAttribute('aria-disabled', String(this.disabled));
    }
}
