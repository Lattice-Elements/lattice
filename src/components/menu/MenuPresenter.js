import ComponentPresenter from '../../core/ComponentPresenter.js';
import { closestMenuItem, menuItemsOf } from './menuItems.js';
import { provisionNodes } from '../../core/provision.js';
import RovingFocus from '../../mixins/RovingFocus.js';
import Typeahead from '../../core/Typeahead.js';
import styles from './menu.css';

const KEY_ACTIONS = {
    'Enter': menu => menu.activateCurrentItem(),
    ' ': menu => menu.activateCurrentItem(),
    'ArrowDown': menu => menu.focusItemNear(menu.currentItem, 1),
    'ArrowUp': menu => menu.focusItemNear(menu.currentItem, -1),
    'Home': menu => menu.focusFirstItem(),
    'End': menu => menu.focusLastItem(),
    'ArrowRight': menu => menu.enterSubmenu(menu.currentItem),
    'ArrowLeft': menu => menu.leaveSubmenu(),
    'Escape': menu => menu.leaveSubmenu(),
};

const KEY_CLAIMS = {
    ArrowRight: menu => Boolean(menu.currentItem?.hasSubmenu),
    ArrowLeft: menu => Boolean(menu.parentItem),
    Escape: menu => Boolean(menu.parentItem),
};

function typeahead(menu, event) {
    menu.focusMatchingItem(event.key);
}

function hasPrefix(item) {
    return item.querySelector(':scope > [data-slot="prefix"]') !== null;
}

export default class MenuPresenter extends ComponentPresenter.with(RovingFocus) {
    static marker = 'ltc-menu';
    static styles = styles;

    static get methods() {
        return ['provision'];
    }

    constructor(host) {
        super(host);
        this.state.typeahead = new Typeahead();
        host.addEventListener('keydown', event => this.handleKeyDown(event));
        host.addEventListener('focusin', event => this.handleFocusIn(event));
        host.addEventListener('mouseover', event => this.handleMouseOver(event));
    }

    get items() {
        return menuItemsOf(this.host);
    }

    get rovingItems() {
        return this.items;
    }

    get parentItem() {
        return closestMenuItem(this.host.parentElement);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'menu');
        this.syncPrefixAlignment();
        this.setCurrentItem(this.items[0]);
    }

    syncPrefixAlignment() {
        this.host.toggleAttribute('data-prefixed', this.items.some(hasPrefix));
    }

    provision(provision) {
        const nest = (item, nested) => item.provision(nested);
        const document = this.host.ownerDocument;
        this.host.replaceChildren(
            ...provisionNodes(document, provision, 'ltc-menu-item', nest)
        );
        if (!this.built) return;
        this.syncPrefixAlignment();
        this.setCurrentItem(this.items[0]);
    }

    focusMatchingItem(key) {
        this.focusItem(this.state.typeahead.match(key, this.items, this.currentItem));
    }

    activateCurrentItem() {
        const item = this.currentItem;
        if (item?.hasSubmenu) return this.enterSubmenu(item);
        item?.click();
    }

    enterSubmenu(item) {
        if (!item?.hasSubmenu) return;
        this.openSubmenu(item);
        const submenuItems = menuItemsOf(item.submenu);
        submenuItems[0]?.focus();
    }

    leaveSubmenu() {
        const parentItem = this.parentItem;
        if (!parentItem) return;
        parentItem.hideSubmenu();
        parentItem.focus();
    }

    openSubmenu(item) {
        this.closeSubmenus(item);
        item.showSubmenu();
    }

    closeSubmenus(except = null) {
        for (const item of this.items) {
            if (item === except) continue;
            item.hideSubmenu();
        }
    }

    itemFor(node) {
        const item = closestMenuItem(node);
        return this.items.includes(item) ? item : null;
    }

    handleKeyDown(event) {
        if (!this.items.includes(event.target)) return;
        const action = this.keyAction(event);
        if (!action) return;
        event.preventDefault();
        action(this, event);
    }

    keyAction(event) {
        if (!this.claimsKey(event.key)) return null;
        if (Object.hasOwn(KEY_ACTIONS, event.key)) return KEY_ACTIONS[event.key];
        return Typeahead.accepts(event) ? typeahead : null;
    }

    claimsKey(key) {
        return !Object.hasOwn(KEY_CLAIMS, key) || KEY_CLAIMS[key](this);
    }

    handleFocusIn(event) {
        if (!this.items.includes(event.target)) return;
        this.setCurrentItem(event.target);
    }

    handleMouseOver(event) {
        const item = this.itemFor(event.target);
        if (!item || item.submenuOpen) return;
        this.closeSubmenus(item);
        item.showSubmenu();
    }
}
