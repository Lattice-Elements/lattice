import { writeAttribute } from '../../core/shared.js';
import Loading from '../../mixins/Loading.js';
import Spinner from '../../mixins/Spinner.js';
import { MenuItemChecked, MenuItemType } from '../../mixins/properties.js';
import { closestMenuItem, menuItemsOf } from '../menu/menuItems.js';
import ItemPresenter from './ItemPresenter.js';
import { createSubmenu } from './submenu.js';
import styles from './menuItem.css';

const ROLES_BY_TYPE = {
    checkbox: 'menuitemcheckbox',
    radio: 'menuitemradio',
};

export default class MenuItemPresenter extends ItemPresenter.with(
    Loading,
    MenuItemChecked,
    MenuItemType,
    Spinner,
) {
    static styles = [ItemPresenter.styles, styles];

    static get methods() {
        return [...super.methods, 'showSubmenu', 'hideSubmenu'];
    }

    static get getters() {
        return ['hasSubmenu', 'submenu', 'submenuOpen'];
    }

    constructor(host) {
        super(host);
        this.watch('type', () => this.updateRole());
        this.watch(['checked', 'type'], () => this.updateAriaChecked());
    }

    get inactiveKeys() {
        return ['disabled', 'loading'];
    }

    get inactive() {
        return this.loading || this.disabled;
    }

    get role() {
        return ROLES_BY_TYPE[this.type] || 'menuitem';
    }

    get ariaChecked() {
        if (!Object.hasOwn(ROLES_BY_TYPE, this.type)) return null;
        return String(this.checked);
    }

    get hasSubmenu() {
        return Boolean(this.state.submenuItems?.length);
    }

    get submenu() {
        return this.submenuParts?.menu ?? null;
    }

    get submenuParts() {
        if (!this.hasSubmenu) return null;
        this.state.submenu ??= this.attachSubmenu();
        return this.state.submenu;
    }

    get submenuOpen() {
        return Boolean(this.state.submenu?.popup.active);
    }

    get slots() {
        return { ...super.slots, submenu: null };
    }

    get managedChildNodes() {
        return [this.body, this.state.spinner, this.state.submenu?.popup];
    }

    attach(key, ...nodes) {
        if (key === 'submenu') this.state.submenuItems ??= nodes;
        super.attach(key, ...nodes);
    }

    build() {
        if (this.state.built) return;
        super.build();
        if (!this.host.hasAttribute('tabindex')) this.host.setAttribute('tabindex', '-1');
        this.updateAriaChecked();
        this.announceSubmenu();
    }

    showSubmenu() {
        if (!this.hasSubmenu || this.inactive) return;
        this.submenuParts.popup.active = true;
        this.host.setAttribute('aria-expanded', 'true');
    }

    hideSubmenu() {
        if (!this.submenuOpen) return;
        for (const item of menuItemsOf(this.submenu)) item.hideSubmenu();
        this.state.submenu.popup.active = false;
        this.host.setAttribute('aria-expanded', 'false');
    }

    attachSubmenu() {
        const submenu = createSubmenu(this.host, this.state.submenuItems);
        this.appendToHost(submenu.popup);
        return submenu;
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
        super.select();
    }

    updateAriaChecked() {
        writeAttribute(this.host, 'aria-checked', this.ariaChecked);
    }
}
