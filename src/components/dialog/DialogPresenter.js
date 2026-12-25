import ComponentPresenter from '../../core/ComponentPresenter.js';
import { lockScrolling, unlockScrolling } from '../../core/scrollLock.js';
import { uniqueId, writeAttribute } from '../../core/shared.js';
import { Label, LightDismiss, NoHeader, ReflectedOpen } from '../../mixins/properties.js';
import styles from './dialog.css';

const DENIED_CLOSE_KEYFRAMES = [{ scale: 1 }, { scale: 1.02 }, { scale: 1 }];
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function isOutside(event, element) {
    const rect = element.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right
        || event.clientY < rect.top || event.clientY > rect.bottom;
}

export default class DialogPresenter extends ComponentPresenter.with(
    Label,
    LightDismiss,
    NoHeader,
    ReflectedOpen,
) {
    static styles = styles;

    static get methods() {
        return ['show', 'hide'];
    }

    constructor(host) {
        super(host);
        this.createDialog();
        this.watch('open', () => this.updateOpen());
        this.watch('label', () => this.updateLabel());
        this.watch('noHeader', () => this.updateLabelling());
    }

    get dialog() {
        return this.state.dialog;
    }

    get slots() {
        return {
            label: null,
            'header-actions': null,
            footer: null,
            body: null,
        };
    }

    get managedChildNodes() {
        return [this.dialog];
    }

    attach(key, ...nodes) {
        this.attach[key].call(this, nodes);
    }

    static {
        Object.assign(this.prototype.attach, {
            label(nodes) { this.state.title.append(...nodes); },
            'header-actions'(nodes) { this.state.headerActions.append(...nodes); },
            footer(nodes) { this.state.footer.append(...nodes); },
            body(nodes) { this.state.body.append(...nodes); },
        });
    }

    createDialog() {
        const document = this.host.ownerDocument;
        const dialog = document.createElement('dialog');
        const header = document.createElement('header');
        const title = this.createPart('div', 'label');
        title.setAttribute('role', 'heading');
        title.setAttribute('aria-level', '2');
        const labelText = document.createTextNode('');
        const headerActions = this.createPart('div', 'header-actions');
        const body = this.createPart('div', 'body');
        const footer = this.createPart('div', 'footer');
        title.append(labelText);
        header.append(title, headerActions, this.createCloseButton());
        dialog.append(header, body, footer);
        dialog.addEventListener('cancel', event => this.handleCancel(event));
        dialog.addEventListener('close', () => this.handleClose());
        dialog.addEventListener('pointerdown', event => this.handlePointerDown(event));
        dialog.addEventListener('click', event => this.handleClick(event));
        Object.assign(this.state, {
            dialog, title, labelText, headerActions, body, footer,
        });
    }

    createPart(tagName, slot) {
        const part = this.host.ownerDocument.createElement(tagName);
        part.setAttribute('data-slot', slot);
        return part;
    }

    createCloseButton() {
        const document = this.host.ownerDocument;
        const button = document.createElement('ltc-button');
        button.setAttribute('variant', 'icon');
        button.setAttribute('aria-label', 'Close');
        button.dataset.slot = 'close';
        const icon = document.createElement('ltc-icon');
        icon.setAttribute('library', 'core');
        icon.setAttribute('name', 'close');
        button.append(icon);
        button.addEventListener('click', () => this.requestClose('close-button'));
        return button;
    }

    build() {
        if (this.state.built) return;
        this.state.title.id = uniqueId(this.host.ownerDocument, 'ltc-dialog-label');
        super.build();
        this.appendToHost(this.dialog);
        this.updateLabel();
        this.updateLabelling();
        this.updateOpen();
    }

    connected() {
        this.updateOpen();
    }

    disconnected() {
        unlockScrolling(this.dialog);
        if (this.dialog.open) this.dialog.close();
    }

    show() {
        if (this.open) return Promise.resolve();
        const shown = this.nextEvent('ltc-after-show');
        this.open = true;
        return shown;
    }

    hide() {
        if (!this.open) return Promise.resolve();
        const hidden = this.nextEvent('ltc-after-hide');
        this.open = false;
        return hidden;
    }

    nextEvent(type) {
        return new Promise(resolve => {
            const listener = event => {
                if (event.target !== this.host) return;
                this.host.removeEventListener(type, listener);
                resolve();
            };
            this.host.addEventListener(type, listener);
        });
    }

    updateOpen() {
        if (!this.state.built || !this.host.isConnected) return;
        if (this.open) return this.openDialog();
        this.closeDialog();
    }

    async openDialog() {
        if (this.dialog.open) return;
        this.emit('ltc-show');
        this.dialog.showModal();
        lockScrolling(this.dialog);
        await this.transitionsFinished();
        this.emit('ltc-after-show');
    }

    closeDialog() {
        if (!this.dialog.open) return;
        this.emit('ltc-hide');
        this.dialog.close();
    }

    async handleClose() {
        if (this.dialog.open || !this.host.isConnected) return;
        unlockScrolling(this.dialog);
        this.adoptNativeClose();
        await this.transitionsFinished();
        this.emit('ltc-after-hide');
    }

    adoptNativeClose() {
        if (!this.open) return;
        this.emit('ltc-hide');
        this.open = false;
    }

    async transitionsFinished() {
        const animations = this.dialog.getAnimations({ subtree: true })
            .filter(animation => animation.effect?.target === this.dialog);
        await Promise.allSettled(animations.map(animation => animation.finished));
    }

    handleCancel(event) {
        if (!event.cancelable) return;
        event.preventDefault();
        this.requestClose('keyboard');
    }

    handlePointerDown(event) {
        if (event.target !== this.dialog || !isOutside(event, this.dialog)) return;
        if (!this.lightDismiss) return this.denyClose();
        this.requestClose('overlay');
    }

    handleClick(event) {
        const closer = event.target.closest('[data-dialog="close"]');
        if (!closer || !this.dialog.contains(closer)) return;
        this.hide();
    }

    requestClose(source) {
        const request = this.emit('ltc-request-close', { source }, { cancelable: true });
        if (request.defaultPrevented) return this.denyClose();
        this.hide();
    }

    denyClose() {
        const view = this.host.ownerDocument.defaultView;
        if (view.matchMedia(REDUCED_MOTION).matches) return;
        this.dialog.animate(DENIED_CLOSE_KEYFRAMES, { duration: 250 });
    }

    updateLabel() {
        this.state.labelText.data = this.label ?? '';
        this.updateLabelling();
    }

    updateLabelling() {
        if (this.noHeader) return this.labelDirectly();
        this.dialog.removeAttribute('aria-label');
        this.dialog.setAttribute('aria-labelledby', this.state.title.id);
    }

    labelDirectly() {
        this.dialog.removeAttribute('aria-labelledby');
        writeAttribute(this.dialog, 'aria-label', this.label);
    }
};
