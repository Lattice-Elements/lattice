import ComponentPresenter from '../../core/ComponentPresenter.js';
import { writeAttribute } from '../../core/shared.js';
import { Label } from '../../mixins/properties.js';
import RovingFocus from '../../mixins/RovingFocus.js';
import { menuItemsOf } from '../menu/menuItems.js';
import {
    barItemOf, dropdownOf, isDropdown, menuOf, prepareItem,
} from './menuBarItems.js';
import { provisionMenuBar, refreshMenu } from './menuBarProvision.js';
import styles from './menuBar.css';

const ITEM_KEYS = {
    ArrowRight: bar => bar.moveFocus(1),
    ArrowLeft: bar => bar.moveFocus(-1),
    Home: bar => bar.focusFirstItem(),
    End: bar => bar.focusLastItem(),
};

const MENU_STEPS = {
    ArrowRight: 1,
    ArrowLeft: -1,
};

function itemKeyAction(key) {
    return Object.hasOwn(ITEM_KEYS, key) ? ITEM_KEYS[key] : null;
}

function leaveMenu(bar, event) {
    const trigger = barItemOf(bar.menuOwning(event.target));
    bar.switchTo(bar.itemNear(trigger, MENU_STEPS[event.key]));
}

export default class MenuBarPresenter extends ComponentPresenter.with(
    Label,
    RovingFocus,
) {
    static marker = 'ltc-menu-bar';
    static styles = styles;

    static get methods() {
        return ['provision'];
    }

    constructor(host) {
        super(host);
        this.state.openMenu = null;
        this.state.provisionedMenus = new Map();
        this.watch('label', () => writeAttribute(this.host, 'aria-label', this.label));
        host.addEventListener('keydown', event => this.handleKeyDown(event));
        host.addEventListener('focusin', event => this.handleFocusIn(event));
        host.addEventListener('mouseover', event => this.handleMouseOver(event));
        host.addEventListener('ltc-show', event => this.handleShow(event));
        host.addEventListener('ltc-hide', event => this.handleHide(event));
    }

    get items() {
        const items = [];
        for (const child of this.host.children) {
            const item = barItemOf(child);
            if (item) items.push(item);
        }
        return items;
    }

    get menus() {
        return [...this.host.children].filter(isDropdown);
    }

    get rovingItems() {
        return this.items;
    }

    canFocusItem(item) {
        return !item.disabled;
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'menubar');
        this.prepareItems();
    }

    provision(provision) {
        const { nodes, menus } = provisionMenuBar(this.host.ownerDocument, provision);
        this.state.provisionedMenus = menus;
        this.state.openMenu = null;
        this.host.replaceChildren(...nodes);
        if (this.built) this.prepareItems();
    }

    prepareItems() {
        for (const item of this.items) prepareItem(item);
        this.setCurrentItem(this.focusableItems[0]);
    }

    itemFor(node) {
        return this.items.find(item => item.contains(node)) ?? null;
    }

    menuOwning(node) {
        return this.menus.find(menu => menu.contains(node)) ?? null;
    }

    isMenu(node) {
        return node.parentElement === this.host && isDropdown(node);
    }

    moveFocus(step) {
        const next = this.itemNear(this.currentItem, step);
        if (this.state.openMenu) return this.switchTo(next);
        this.focusItem(next);
    }

    switchTo(item) {
        if (!item) return;
        this.focusItem(item);
        const dropdown = dropdownOf(item);
        dropdown?.show();
        if (dropdown?.open) this.focusFirstMenuItem(dropdown);
    }

    focusFirstMenuItem(dropdown) {
        menuItemsOf(menuOf(dropdown))[0]?.focus();
    }

    handleKeyDown(event) {
        if (event.defaultPrevented) return;
        const action = this.keyAction(event);
        if (!action) return;
        event.preventDefault();
        action(this, event);
    }

    keyAction(event) {
        if (this.itemFor(event.target)) return itemKeyAction(event.key);
        if (!Object.hasOwn(MENU_STEPS, event.key)) return null;
        return this.menuOwning(event.target) ? leaveMenu : null;
    }

    handleFocusIn(event) {
        const item = this.itemFor(event.target);
        if (item) this.setCurrentItem(item);
    }

    handleMouseOver(event) {
        if (!this.state.openMenu) return;
        const item = this.itemFor(event.target);
        const dropdown = item && dropdownOf(item);
        if (!dropdown || dropdown === this.state.openMenu) return;
        this.focusItem(item);
        dropdown.show();
    }

    handleShow(event) {
        const dropdown = event.target;
        if (!this.isMenu(dropdown)) return;
        const previous = this.state.openMenu;
        this.state.openMenu = dropdown;
        refreshMenu(this.state.provisionedMenus.get(dropdown));
        if (previous && previous !== dropdown) previous.hide();
    }

    handleHide(event) {
        if (event.target === this.state.openMenu) this.state.openMenu = null;
    }
}
