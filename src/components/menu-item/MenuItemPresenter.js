import ComponentPresenter from '../../core/ComponentPresenter.js';
import { writeAttribute } from '../../core/shared.js';
import Loading from '../../mixins/Loading.js';
import Spinner from '../../mixins/Spinner.js';
import {
    Disabled,
    MenuItemChecked,
    MenuItemType,
    Value,
} from '../../mixins/properties.js';
import { closestMenuItem, menuItemsOf } from '../menu/menuItems.js';
import { createSubmenuPopup } from './submenuPopup.js';
import styles from './menuItem.css';

const ROLES_BY_TYPE = {
    checkbox: 'menuitemcheckbox',
    radio: 'menuitemradio',
};

export default class MenuItemPresenter extends ComponentPresenter.with(
    Disabled,
    Loading,
    MenuItemChecked,
    MenuItemType,
    Spinner,
    Value,
) {
    static styles = styles;

    static get methods() {
        return ['getTextLabel', 'showSubmenu', 'hideSubmenu'];
    }

    static get getters() {
        return ['hasSubmenu', 'submenu', 'submenuOpen'];
    }

    constructor(host) {
        super(host);
        this.watch(['loading', 'disabled'], () => this.updateAriaDisabled());
        this.watch('type', () => this.updateRole());
        this.watch(['checked', 'type'], () => this.updateAriaChecked());
        host.addEventListener('click', event => this.handleClick(event));
    }

    get inactive() {
        return this.loading || this.disabled;
    }

    get ariaChecked() {
        if (!Object.hasOwn(ROLES_BY_TYPE, this.type)) return null;
        return String(this.checked);
    }

    get submenu() {
        return this.state.submenu ?? null;
    }

    get hasSubmenu() {
        return Boolean(this.state.submenu);
    }

    get submenuOpen() {
        return Boolean(this.state.submenuPopup?.active);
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
        return [this.body, this.state.spinner, this.state.submenuPopup];
    }

    attach(key, ...nodes) {
        if (key === 'submenu') this.state.submenu ??= nodes[0];
        super.attach(key, ...nodes);
    }

    build() {
        if (this.state.built) return;
        super.build();
        if (!this.host.hasAttribute('tabindex')) this.host.setAttribute('tabindex', '-1');
        this.updateRole();
        this.updateAriaChecked();
        this.updateAriaDisabled();
        this.announceSubmenu();
    }

    getTextLabel() {
        return this.body?.textContent.trim() ?? '';
    }

    showSubmenu() {
        if (!this.hasSubmenu || this.inactive) return;
        this.ensureSubmenuPopup().active = true;
        this.host.setAttribute('aria-expanded', 'true');
    }

    hideSubmenu() {
        if (!this.submenuOpen) return;
        for (const item of menuItemsOf(this.submenu)) item.hideSubmenu();
        this.state.submenuPopup.active = false;
        this.host.setAttribute('aria-expanded', 'false');
    }

    ensureSubmenuPopup() {
        this.state.submenuPopup ??= this.attachSubmenuPopup();
        return this.state.submenuPopup;
    }

    attachSubmenuPopup() {
        const popup = createSubmenuPopup(this.host, this.submenu);
        this.appendToHost(popup);
        return popup;
    }

    announceSubmenu() {
        if (!this.hasSubmenu) return;
        this.host.setAttribute('aria-haspopup', 'menu');
        this.host.setAttribute('aria-expanded', 'false');
    }

    handleClick(event) {
        if (closestMenuItem(event.target) !== this.host) return;
        if (this.hasSubmenu) return this.toggleSubmenu();
        this.select();
    }

    toggleSubmenu() {
        if (this.submenuOpen) return this.hideSubmenu();
        this.showSubmenu();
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
