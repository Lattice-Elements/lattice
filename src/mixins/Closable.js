import Attribute from './factories/Attribute.js';
import { attributePresence } from '../core/propertyValues.js';

const Closable = Attribute('closable', attributePresence);

Closable.init = function() {
    this.watch('closable', () => Closable.afterBuild.call(this));
};

Closable.bindCloseButton = function(button) {
    return button;
};

Closable.adoptCloseButton = function() {
    const existing = this.host.querySelector(':scope > [data-slot="close"]');
    if (!existing) return null;
    this.state.closeButton = this.bindCloseButton(existing);
    return this.state.closeButton;
};

Closable.createCloseButton = function() {
    const button = this.host.ownerDocument.createElement('ltc-button');
    button.setAttribute('variant', 'icon');
    button.dataset.slot = 'close';
    this.localize(button, 'close');
    const icon = this.host.ownerDocument.createElement('ltc-icon');
    icon.setAttribute('library', 'core');
    icon.setAttribute('name', 'close');
    button.append(icon);
    return this.bindCloseButton(button);
};

Closable.attachCloseButton = function() {
    this.state.closeButton ||= (this.shouldAdopt() && this.adoptCloseButton())
        || this.createCloseButton();
    if (this.state.closeButton.parentNode !== this.host)
        this.host.append(this.state.closeButton);
};

Closable.afterBuild = function() {
    if (!this.state.built) return;
    if (this.closable && !this.state.closeButton?.isConnected)
        this.attachCloseButton();
    if (!this.closable && this.state.closeButton?.isConnected)
        this.state.closeButton.remove();
};

export default Closable;
