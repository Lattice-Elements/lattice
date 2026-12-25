import Attribute from './factories/Attribute.js';
import { attributePresence } from '../core/propertyValues.js';

const Removable = Attribute('removable', attributePresence);

Removable.init = function() {
    this.watch('removable', () => {
        if (this.state.built) Removable.afterBuild.call(this);
    });
};

Removable.createRemoveButton = function() {
    const document = this.host.ownerDocument;
    const button = document.createElement('ltc-button');
    button.setAttribute('variant', 'icon');
    button.setAttribute('aria-label', 'Remove');
    button.dataset.slot = 'remove';
    const icon = document.createElement('ltc-icon');
    icon.setAttribute('library', 'core');
    icon.setAttribute('name', 'close');
    button.append(icon);
    button.addEventListener('click', () => this.emit('ltc-remove'));
    return button;
};

Removable.attachRemoveButton = function() {
    this.state.removeButton ||= this.createRemoveButton();
    this.host.append(this.state.removeButton);
};

Removable.afterBuild = function() {
    const attached = this.state.removeButton?.parentNode === this.host;
    if (this.removable && !attached) this.attachRemoveButton();
    if (!this.removable && attached) this.state.removeButton.remove();
};

export default Removable;
