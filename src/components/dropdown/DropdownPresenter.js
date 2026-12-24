import ComponentPresenter from '../../core/ComponentPresenter.js';
import {
    Disabled, Distance, DropdownSync, Placement, ReflectedOpen, Skidding,
    StayOpenOnSelect,
} from '../../mixins/properties.js';
import DropdownDismissal from './DropdownDismissal.js';
import styles from './dropdown.css';

const POSITIONING_KEYS = ['placement', 'distance', 'skidding', 'sync'];
const POPUP_ATTRIBUTES = {
    'flip': '',
    'shift': '',
    'auto-size': 'vertical',
    'auto-size-padding': '10',
};
const TRIGGER_KEY_ITEMS = {
    ArrowDown: 0,
    ArrowUp: -1,
};
const MENU_ITEM = '[role^="menuitem"]';

export default class DropdownPresenter extends ComponentPresenter.with(
    Disabled,
    Distance,
    DropdownSync,
    Placement,
    ReflectedOpen,
    Skidding,
    StayOpenOnSelect,
) {
    static styles = styles;

    static get methods() {
        return ['show', 'hide', 'reposition'];
    }

    constructor(host) {
        super(host);
        this.state.popup = this.createPopup();
        this.state.dismissal = new DropdownDismissal(this);
        this.watch(POSITIONING_KEYS, () => this.forwardPositioning());
        this.watch('open', () => this.updateOpen());
        this.watch('disabled', () => this.updateDisabled());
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

    get managedChildNodes() {
        return [this.state.popup];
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

    createPopup() {
        const popup = this.host.ownerDocument.createElement('ltc-popup');
        for (const [name, value] of Object.entries(POPUP_ATTRIBUTES))
            popup.setAttribute(name, value);
        return popup;
    }

    attach(key, ...nodes) {
        if (!nodes.length) return;
        const target = key === 'body' ? this.state.popup : this.host;
        Element.prototype.append.call(target, ...nodes);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.appendToHost(this.state.popup);
        this.forwardPositioning();
        this.prepareTrigger();
        this.applyOpen();
    }

    connected() {
        this.updateDismissal();
    }

    disconnected() {
        this.state.dismissal.stop();
    }

    show() {
        if (this.disabled) return;
        this.open = true;
    }

    hide() {
        this.open = false;
    }

    reposition() {
        this.state.popup.reposition();
    }

    focusTrigger() {
        this.trigger?.focus();
    }

    focusItemAt(index) {
        if (!this.open) return;
        this.menuItems.at(index)?.focus();
    }

    forwardPositioning() {
        for (const key of POSITIONING_KEYS)
            this.state.popup[key] = this[key];
    }

    prepareTrigger() {
        const trigger = this.trigger;
        if (!trigger) return;
        customElements.upgrade(trigger);
        trigger.ariaHasPopup = 'true';
        this.state.popup.anchor = trigger;
    }

    updateOpen() {
        if (!this.built) return;
        this.applyOpen();
        this.emit(this.open ? 'ltc-show' : 'ltc-hide');
    }

    applyOpen() {
        this.state.popup.active = this.open;
        this.updateTriggerExpanded();
        this.updateDismissal();
        this.closeSubmenusWhenHidden();
    }

    closeSubmenusWhenHidden() {
        if (this.open) return;
        for (const item of this.menuItems) item.hideSubmenu?.();
    }

    updateTriggerExpanded() {
        const trigger = this.trigger;
        if (!trigger) return;
        trigger.ariaExpanded = String(this.open);
    }

    updateDismissal() {
        if (this.open && this.host.isConnected) return this.state.dismissal.start();
        this.state.dismissal.stop();
    }

    updateDisabled() {
        if (this.disabled) this.hide();
    }

    isTriggerEvent(event) {
        return Boolean(this.trigger?.contains(event.target));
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
