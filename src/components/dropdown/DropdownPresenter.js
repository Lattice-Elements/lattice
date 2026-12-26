import { StayOpenOnSelect } from '../../mixins/properties.js';
import PanelPresenter from './PanelPresenter.js';
import styles from './dropdown.css';

const TRIGGER_KEY_ITEMS = {
    ArrowDown: 0,
    ArrowUp: -1,
};
const MENU_ITEM = '[role^="menuitem"]';

export default class DropdownPresenter extends PanelPresenter.with(StayOpenOnSelect) {
    static marker = 'ltc-dropdown';
    static styles = styles;

    constructor(host) {
        super(host);
        host.addEventListener('click', event => this.handleClick(event));
        host.addEventListener('keydown', event => this.handleKeyDown(event));
        host.addEventListener('ltc-select', () => this.handleSelect());
    }

    get slots() {
        return {
            trigger: null,
            body: null,
        };
    }

    get trigger() {
        return this.host.querySelector(':scope > [data-slot="trigger"]');
    }

    get menu() {
        return this.state.popup.querySelector('[role="menu"]');
    }

    get menuItems() {
        const menu = this.menu;
        if (!menu) return [];
        return [...menu.children].filter(item => item.matches(MENU_ITEM));
    }

    attach(key, ...nodes) {
        if (!nodes.length) return;
        const target = key === 'body' ? this.state.popup : this.host;
        Element.prototype.append.call(target, ...nodes);
    }

    focusItemAt(index) {
        if (!this.open) return;
        this.menuItems.at(index)?.focus();
    }

    applyOpen() {
        super.applyOpen();
        this.closeSubmenusWhenHidden();
    }

    closeSubmenusWhenHidden() {
        if (this.open) return;
        for (const item of this.menuItems) item.hideSubmenu?.();
    }

    handleClick(event) {
        if (!this.isTriggerEvent(event)) return;
        if (this.open) return this.hide();
        this.show();
        const fromKeyboard = event.detail === 0;
        if (fromKeyboard) this.focusItemAt(0);
    }

    handleKeyDown(event) {
        if (!Object.hasOwn(TRIGGER_KEY_ITEMS, event.key)) return;
        if (!this.isTriggerEvent(event)) return;
        event.preventDefault();
        this.show();
        this.focusItemAt(TRIGGER_KEY_ITEMS[event.key]);
    }

    handleSelect() {
        if (this.stayOpenOnSelect) return;
        this.hide();
        this.focusTrigger();
    }
}
