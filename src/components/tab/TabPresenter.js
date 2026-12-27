import ComponentPresenter from '../../core/ComponentPresenter.js';
import BodyText from '../../mixins/BodyText.js';
import Closable from '../../mixins/Closable.js';
import Localized from '../../mixins/Localized.js';
import { Active, Disabled, Value } from '../../mixins/properties.js';
import styles from './tab.css';

export default class TabPresenter extends ComponentPresenter.with(
    Active,
    BodyText,
    Closable,
    Disabled,
    Localized,
    Value,
) {
    static marker = 'ltc-tab';
    static styles = styles;

    constructor(host) {
        super(host);
        this.watch('active', () => this.updateAriaSelected());
        this.watch('disabled', () => this.updateAriaDisabled());
    }

    get managedChildNodes() {
        return [this.state.closeButton];
    }

    get attachedCloseButton() {
        return this.host.querySelector(':scope > [data-slot="close"]');
    }

    insertBodyText(text) {
        const node = this.host.ownerDocument.createTextNode(text);
        this.host.insertBefore(node, this.attachedCloseButton);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'tab');
        this.updateAriaSelected();
        this.updateAriaDisabled();
    }

    createCloseButton() {
        const button = this.host.ownerDocument.createElement('span');
        button.dataset.slot = 'close';
        button.setAttribute('aria-hidden', 'true');
        return button;
    }

    updateAriaSelected() {
        this.host.setAttribute('aria-selected', String(this.active));
    }

    updateAriaDisabled() {
        this.host.setAttribute('aria-disabled', String(this.disabled));
    }
}
