import ComponentPresenter from '../../core/ComponentPresenter.js';
import {
    Disabled, Distance, DropdownSync, Placement, ReflectedOpen, Skidding,
} from '../../mixins/properties.js';
import PanelDismissal from './PanelDismissal.js';

const POSITIONING_KEYS = ['placement', 'distance', 'skidding', 'sync'];
const POPUP_ATTRIBUTES = {
    'flip': '',
    'shift': '',
    'auto-size': 'vertical',
    'auto-size-padding': '10',
};

export default class PanelPresenter extends ComponentPresenter.with(
    Disabled,
    Distance,
    DropdownSync,
    Placement,
    ReflectedOpen,
    Skidding,
) {
    static get methods() {
        return ['show', 'hide', 'reposition'];
    }

    constructor(host) {
        super(host);
        this.state.popup = null;
        this.state.dismissal = new PanelDismissal(this);
        this.watch(POSITIONING_KEYS, () => this.forwardPositioning());
        this.watch('open', () => this.updateOpen());
        this.watch('disabled', () => this.updateDisabled());
    }

    get managedChildNodes() {
        return [this.state.popup];
    }

    get inactive() {
        return this.disabled;
    }

    get popupKind() {
        return 'true';
    }

    get popup() {
        return this.state.popup ?? this.createPopup();
    }

    get panelNodes() {
        return [];
    }

    createPopup() {
        const popup = this.host.ownerDocument.createElement('ltc-popup');
        for (const [name, value] of Object.entries(POPUP_ATTRIBUTES))
            popup.setAttribute(name, value);
        this.state.popup = popup;
        this.forwardPositioning();
        popup.append(...this.panelNodes);
        this.appendToHost(popup);
        this.anchorPopup();
        return popup;
    }

    build() {
        if (this.state.built) return;
        super.build();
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
        if (this.inactive) return;
        this.open = true;
    }

    hide() {
        this.open = false;
    }

    reposition() {
        this.state.popup?.reposition();
    }

    focusTrigger() {
        this.trigger?.focus();
    }

    forwardPositioning() {
        if (!this.state.popup) return;
        for (const key of POSITIONING_KEYS) this.forwardPosition(key);
    }

    forwardPosition(key) {
        const { popup } = this.state;
        if (popup[key] !== this[key]) popup[key] = this[key];
    }

    prepareTrigger() {
        const trigger = this.trigger;
        if (!trigger) return;
        customElements.upgrade(trigger);
        trigger.ariaHasPopup = this.popupKind;
        this.anchorPopup();
    }

    anchorPopup() {
        const { popup } = this.state;
        if (popup && this.trigger) popup.anchor = this.trigger;
    }

    updateOpen() {
        if (!this.built) return;
        this.applyOpen();
        this.emit(this.open ? 'ltc-show' : 'ltc-hide');
    }

    applyOpen() {
        this.updatePopupActive();
        this.updateTriggerExpanded();
        this.updateDismissal();
    }

    updatePopupActive() {
        if (!this.open && !this.state.popup) return;
        this.popup.active = this.open;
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
        if (this.inactive) this.hide();
    }

    isTriggerEvent(event) {
        return Boolean(this.trigger?.contains(event.target));
    }
}
