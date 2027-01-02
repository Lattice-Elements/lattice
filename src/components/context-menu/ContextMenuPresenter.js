import ComponentPresenter from '../../core/ComponentPresenter.js';
import PanelDismissal from '../dropdown/PanelDismissal.js';
import { menuItemsOf } from '../menu/menuItems.js';
import { anchorAt, anchorFor } from './contextMenuAnchors.js';
import styles from './contextMenu.css';

const POPUP_ATTRIBUTES = {
    'placement': 'bottom-start',
    'flip': '',
    'shift': '',
    'shift-padding': '8',
    'auto-size': 'vertical',
    'auto-size-padding': '10',
};

export default class ContextMenuPresenter extends ComponentPresenter {
    static marker = 'ltc-context-menu';
    static styles = styles;

    static get methods() {
        return ['show', 'showAt', 'hide'];
    }

    static get getters() {
        return ['open'];
    }

    constructor(host) {
        super(host);
        this.state.popup = null;
        this.state.parked = null;
        this.state.open = false;
        this.state.origin = null;
        this.state.dismissal = new PanelDismissal(this);
        host.addEventListener('ltc-select', () => this.handleSelect());
        host.addEventListener('contextmenu', event => this.keepContextMenu(event));
    }

    get open() {
        return this.state.open;
    }

    get slots() {
        return { body: null };
    }

    get managedChildNodes() {
        return [this.state.popup, this.state.parked];
    }

    get popup() {
        return this.state.popup ?? this.createPopup();
    }

    get menu() {
        return this.state.popup?.querySelector('[role="menu"]') ?? null;
    }

    attach(key, ...nodes) {
        if (!nodes.length) return;
        Element.prototype.append.call(this.parkPanel(), ...nodes);
    }

    parkPanel() {
        if (this.state.parked) return this.state.parked;
        const parked = this.host.ownerDocument.createElement('div');
        parked.hidden = true;
        this.appendToHost(parked);
        this.state.parked = parked;
        return parked;
    }

    takeParkedNodes() {
        const { parked } = this.state;
        if (!parked) return [];
        parked.remove();
        this.state.parked = null;
        return [...parked.childNodes];
    }

    createPopup() {
        const popup = this.host.ownerDocument.createElement('ltc-popup');
        for (const [name, value] of Object.entries(POPUP_ATTRIBUTES))
            popup.setAttribute(name, value);
        popup.append(...this.takeParkedNodes());
        this.appendToHost(popup);
        this.state.popup = popup;
        return popup;
    }

    disconnected() {
        this.hide();
    }

    show(event) {
        event.preventDefault();
        this.openAt(anchorFor(event));
    }

    showAt(x, y) {
        this.openAt(anchorAt(x, y));
    }

    hide() {
        if (!this.state.open) return;
        this.state.open = false;
        this.state.dismissal.stop();
        this.state.popup.active = false;
        this.closeSubmenus();
        this.emit('ltc-hide');
    }

    openAt(anchor) {
        if (!this.host.isConnected) return;
        const wasOpen = this.state.open;
        if (!wasOpen) this.state.origin = this.host.ownerDocument.activeElement;
        const popup = this.popup;
        popup.anchor = anchor;
        popup.active = true;
        this.state.open = true;
        this.state.dismissal.start();
        menuItemsOf(this.menu)[0]?.focus();
        if (!wasOpen) this.emit('ltc-show');
    }

    closeSubmenus() {
        for (const item of menuItemsOf(this.menu)) item.hideSubmenu();
    }

    focusTrigger() {
        this.state.origin?.focus?.();
    }

    keepContextMenu(event) {
        event.preventDefault();
        event.stopPropagation();
    }

    handleSelect() {
        this.hide();
        this.focusTrigger();
    }
}
