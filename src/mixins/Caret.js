import Attribute from './factories/Attribute.js';
import { attributePresence } from '../core/propertyValues.js';

const Caret = Attribute('caret', attributePresence);

Caret.init = function() {
    this.watch('caret', () => Caret.afterBuild.call(this));
};

Caret.createCaret = function() {
    const caret = this.host.ownerDocument.createElement('span');
    caret.className = 'ltc-caret';
    caret.textContent = '▾';
    caret.setAttribute('aria-hidden', 'true');
    return caret;
};

Caret.adoptCaret = function() {
    const existing = this.control?.querySelector(':scope > .ltc-caret');
    if (!existing) return null;
    this.state.caret = existing;
    return existing;
};

Caret.attachCaret = function() {
    this.state.caret ||= (this.shouldAdopt() && this.adoptCaret())
        || this.createCaret();
    if (this.state.caret.parentNode !== this.control)
        this.control.append(this.state.caret);
};

Caret.afterBuild = function() {
    if (!this.state.built) return;
    const hasCaret = this.caret;
    if (hasCaret && !this.state.caret?.isConnected)
        this.attachCaret();
    if (!hasCaret && this.state.caret?.isConnected)
        this.state.caret.remove();
};

export default Caret;
