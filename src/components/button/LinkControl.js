import { writeAttribute } from '../../core/shared.js';
import ButtonControl from './ButtonControl.js';

const BUTTON_ONLY_ATTRIBUTES = new Set([
    'type', 'name', 'value', 'disabled', 'form',
    'formaction', 'formenctype', 'formmethod', 'formnovalidate', 'formtarget',
]);

export default class LinkControl extends ButtonControl {
    static matches(host, authored) {
        if (authored) return authored.localName === 'a';
        return host.hasAttribute('href');
    }

    adopt() {
        const link = this.authored ?? this.createLink();
        this.replaceControl(link);
        this.presenter.state.button.type = 'button';
        link.addEventListener('click', event => this.handleClick(event));
    }

    createLink() {
        return this.presenter.host.ownerDocument.createElement('a');
    }

    transfers(name) {
        return !BUTTON_ONLY_ATTRIBUTES.has(name);
    }

    get address() {
        return this.presenter.href ?? this.authoredAddress ?? null;
    }

    rememberAuthoredAddress() {
        const href = this.element.getAttribute('href');
        if (this.authored && href !== null) this.authoredAddress = href;
    }

    update() {
        const { inactive } = this.presenter;
        this.rememberAuthoredAddress();
        writeAttribute(this.element, 'href', inactive ? null : this.address);
        this.updateRole(inactive);
        writeAttribute(this.element, 'aria-disabled', inactive ? 'true' : null);
    }

    updateRole(inactive) {
        const role = this.element.getAttribute('role');
        if (role !== null && role !== 'link') return;
        writeAttribute(this.element, 'role', inactive ? 'link' : null);
    }

    handleClick(event) {
        if (!this.presenter.inactive) return;
        event.preventDefault();
        event.stopPropagation();
    }
}
