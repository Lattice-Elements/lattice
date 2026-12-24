import ComponentPresenter from '../../core/ComponentPresenter.js';
import { writeAttribute } from '../../core/shared.js';
import Chevron from '../../mixins/Chevron.js';
import Loading from '../../mixins/Loading.js';
import StateMarker from '../../mixins/StateMarker.js';
import {
    Disabled,
    MenuItemChecked,
    MenuItemType,
    Value,
} from '../../mixins/properties.js';
import styles from './menuItem.css';

const ROLES_BY_TYPE = {
    checkbox: 'menuitemcheckbox',
    radio: 'menuitemradio',
};

export default class MenuItemPresenter extends ComponentPresenter.with(
    Chevron,
    Disabled,
    Loading,
    MenuItemChecked,
    MenuItemType,
    Value,
    StateMarker,
) {
    static styles = styles;

    constructor(host) {
        super(host);
        this.watch(['loading', 'disabled'], () => this.updateAriaDisabled());
        this.watch('type', () => this.updateRole());
        this.watch(['checked', 'type'], () => this.updateAriaChecked());
        host.addEventListener('click', () => this.select());
    }

    get inactive() {
        return this.loading || this.disabled;
    }

    get ariaChecked() {
        if (!Object.hasOwn(ROLES_BY_TYPE, this.type)) return null;
        return String(this.checked);
    }

    get slots() {
        return {
            prefix: null,
            body: () => this.createBodySlot('span'),
            suffix: null,
            submenu: null,
        };
    }

    get managedChildNodes() {
        return [this.body, this.state.spinner, this.state.marker];
    }

    build() {
        if (this.state.built) return;
        super.build();
        if (!this.host.hasAttribute('tabindex')) this.host.setAttribute('tabindex', '-1');
        this.updateRole();
        this.updateAriaChecked();
        this.updateAriaDisabled();
    }

    select() {
        if (this.inactive) return;
        if (this.type === 'checkbox') this.checked = !this.checked;
        this.emit('ltc-select', { item: this.host });
    }

    updateRole() {
        this.host.setAttribute('role', ROLES_BY_TYPE[this.type] || 'menuitem');
    }

    updateAriaChecked() {
        writeAttribute(this.host, 'aria-checked', this.ariaChecked);
    }

    updateAriaDisabled() {
        this.host.setAttribute('aria-disabled', String(this.inactive));
    }
}
