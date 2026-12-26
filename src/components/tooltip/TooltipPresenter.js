import ComponentPresenter from '../../core/ComponentPresenter.js';
import { addAttributeToken, uniqueId } from '../../core/shared.js';
import {
    Content, Disabled, PopupPlacement, ReflectedOpen, Skidding, TooltipDistance,
    TooltipTrigger,
} from '../../mixins/properties.js';
import { parseDuration } from './durations.js';
import { TRIGGER_EVENTS } from './tooltipTriggers.js';
import styles from './tooltip.css';

const POSITIONING_KEYS = ['placement', 'distance', 'skidding'];
const POPUP_ATTRIBUTES = { arrow: '', flip: '', shift: '' };
const SHOW_DELAY = '--ltc-tooltip-show-delay';
const HIDE_DELAY = '--ltc-tooltip-hide-delay';

export default class TooltipPresenter extends ComponentPresenter.with(
    Content,
    Disabled,
    PopupPlacement,
    ReflectedOpen,
    Skidding,
    TooltipDistance,
    TooltipTrigger,
) {
    static marker = 'ltc-tooltip';
    static styles = styles;

    static get methods() {
        return ['show', 'hide'];
    }

    constructor(host) {
        super(host);
        this.state.tooltip = host.ownerDocument.createElement('div');
        this.state.tooltip.setAttribute('role', 'tooltip');
        this.state.text = host.ownerDocument.createTextNode('');
        this.handleDocumentKeyDown = event => this.dismissOnEscape(event);
        this.watch('content', () => this.updateContent());
        this.watch(POSITIONING_KEYS, () => this.forwardPositioning(this.state.popup));
        this.watch('open', () => this.updateOpen());
        this.watch('disabled', () => this.updateDisabled());
        for (const [type, { trigger, handle }] of Object.entries(TRIGGER_EVENTS))
            host.addEventListener(type, () => this.handleTrigger(trigger, handle));
    }

    get slots() {
        return {
            content: null,
            body: null,
        };
    }

    get managedChildNodes() {
        return [this.state.tooltip, this.state.popup];
    }

    get target() {
        const children = [...this.host.children];
        return children.find(child => !this.managedChildNodes.includes(child)) ?? null;
    }

    get triggers() {
        return this.trigger.split(' ');
    }

    attach(key, ...nodes) {
        if (!nodes.length) return;
        const target = key === 'content' ? this.state.tooltip : this.host;
        Element.prototype.append.call(target, ...nodes);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.useTextContentByDefault();
        this.state.tooltip.id = uniqueId(this.host.ownerDocument, 'ltc-tooltip');
        this.appendToHost(this.state.tooltip);
        this.describeTarget();
        this.applyOpen();
    }

    connected() {
        this.updateEscapeListener();
    }

    disconnected() {
        clearTimeout(this.state.hoverTimer);
        const document = this.host.ownerDocument;
        document.removeEventListener('keydown', this.handleDocumentKeyDown);
    }

    show() {
        if (this.disabled) return;
        this.open = true;
    }

    hide() {
        this.open = false;
    }

    toggle() {
        if (this.open) return this.hide();
        this.show();
    }

    scheduleShow() {
        this.schedule(() => this.show(), SHOW_DELAY);
    }

    scheduleHide() {
        this.schedule(() => this.hide(), HIDE_DELAY);
    }

    schedule(action, delayProperty) {
        clearTimeout(this.state.hoverTimer);
        const delay = getComputedStyle(this.host).getPropertyValue(delayProperty);
        this.state.hoverTimer = setTimeout(action, parseDuration(delay));
    }

    useTextContentByDefault() {
        if (this.state.tooltip.hasChildNodes()) return;
        this.state.tooltip.append(this.state.text);
    }

    updateContent() {
        this.state.text.data = this.content ?? '';
    }

    describeTarget() {
        const target = this.target;
        if (!target) return;
        addAttributeToken(target, 'aria-describedby', this.state.tooltip.id);
    }

    forwardPositioning(popup) {
        if (!popup) return;
        for (const key of POSITIONING_KEYS)
            popup[key] = this[key];
    }

    updateOpen() {
        if (!this.built) return;
        this.applyOpen();
        this.emit(this.open ? 'ltc-show' : 'ltc-hide');
    }

    applyOpen() {
        this.updateEscapeListener();
        if (!this.open && !this.state.popup) return;
        this.ensurePopup().active = this.open;
    }

    ensurePopup() {
        this.state.popup ??= this.attachPopup();
        return this.state.popup;
    }

    attachPopup() {
        const popup = this.host.ownerDocument.createElement('ltc-popup');
        for (const [name, value] of Object.entries(POPUP_ATTRIBUTES))
            popup.setAttribute(name, value);
        this.forwardPositioning(popup);
        popup.append(this.state.tooltip);
        popup.anchor = this.target;
        this.appendToHost(popup);
        return popup;
    }

    updateEscapeListener() {
        const document = this.host.ownerDocument;
        document.removeEventListener('keydown', this.handleDocumentKeyDown);
        if (!this.open || !this.host.isConnected) return;
        document.addEventListener('keydown', this.handleDocumentKeyDown);
    }

    updateDisabled() {
        if (this.disabled) this.hide();
    }

    handleTrigger(trigger, handle) {
        if (!this.triggers.includes(trigger)) return;
        handle(this);
    }

    dismissOnEscape(event) {
        if (event.key !== 'Escape') return;
        this.hide();
    }
}
