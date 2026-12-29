import { writeAttribute } from '../../core/shared.js';
import ButtonControl from './ButtonControl.js';

const BUTTON_ONLY_ATTRIBUTES = new Set([
    'type', 'name', 'value', 'disabled', 'form',
    'formaction', 'formenctype', 'formmethod', 'formnovalidate', 'formtarget',
]);

export default class LinkControl extends ButtonControl {
    static matches(host) {
        return host.hasAttribute('href');
    }

    adopt() {
        const button = this.element;
        const link = button.ownerDocument.createElement('a');
        for (const { name, value } of button.attributes) {
            if (BUTTON_ONLY_ATTRIBUTES.has(name)) continue;
            link.setAttribute(name, value);
        }
        link.append(...button.childNodes);
        button.type = 'button';
        this.presenter.control = link;
        this.hydrate(link);
    }

    hydrate(element) {
        element.addEventListener('click', event => this.handleClick(event));
    }

    update() {
        const { inactive, href } = this.presenter;
        writeAttribute(this.element, 'href', inactive ? null : href);
        writeAttribute(this.element, 'role', inactive ? 'link' : null);
        writeAttribute(this.element, 'aria-disabled', inactive ? 'true' : null);
    }

    handleClick(event) {
        if (!this.presenter.inactive) return;
        event.preventDefault();
        event.stopPropagation();
    }
}
