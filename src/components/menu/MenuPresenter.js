import ComponentPresenter from '../../core/ComponentPresenter.js';
import { closestMenuItem, menuItemsOf } from './menuItems.js';
import { provisionNodes } from '../../core/provision.js';
import Typeahead from './Typeahead.js';
import styles from './menu.css';

const KEY_ACTIONS = {
    'Enter': menu => menu.activateCurrentItem(),
    ' ': menu => menu.activateCurrentItem(),
    'ArrowDown': menu => menu.focusItemAt(menu.currentIndex + 1),
    'ArrowUp': menu => menu.focusItemAt(menu.currentIndex - 1),
    'Home': menu => menu.focusItemAt(0),
    'End': menu => menu.focusItemAt(-1),
    'ArrowRight': menu => menu.enterSubmenu(menu.currentItem),
    'ArrowLeft': menu => menu.leaveSubmenu(),
};

function typeahead(menu, event) {
    menu.focusMatchingItem(event.key);
}

export default class MenuPresenter extends ComponentPresenter {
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

    get currentItem() {
        return this.items.find(item => item.getAttribute('tabindex') === '0') ?? null;
    }

    get currentIndex() {
        return Math.max(0, this.items.indexOf(this.currentItem));
    }

    get parentItem() {
        return closestMenuItem(this.host.parentElement);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'menu');
        this.setCurrentItem(this.items[0]);
    }

    provision(provision) {
        const nest = (item, nested) => item.provision(nested);
        const document = this.host.ownerDocument;
        this.host.replaceChildren(
            ...provisionNodes(document, provision, 'ltc-menu-item', nest)
        );
        if (this.built) this.setCurrentItem(this.items[0]);
    }

    setCurrentItem(current) {
        if (!current) return;
        for (const item of this.items)
            item.setAttribute('tabindex', item === current ? '0' : '-1');
    }

    focusItem(item) {
        if (!item) return;
        this.setCurrentItem(item);
        item.focus();
    }

    focusItemAt(index) {
        const items = this.items;
        if (!items.length) return;
        this.focusItem(items.at(index % items.length));
    }

    focusMatchingItem(key) {
        const items = this.items;
        const start = this.currentIndex;
        const ordered = [...items.slice(start + 1), ...items.slice(0, start + 1)];
        this.focusItem(this.state.typeahead.match(key, ordered));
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
        if (Object.hasOwn(KEY_ACTIONS, event.key)) return KEY_ACTIONS[event.key];
        return Typeahead.accepts(event) ? typeahead : null;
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
