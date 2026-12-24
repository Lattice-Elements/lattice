import Attribute from './factories/Attribute.js';
import { attributePresence } from '../core/propertyValues.js';

const Arrow = Attribute('arrow', attributePresence);

Arrow.init = function() {
    this.watch('arrow', () => Arrow.afterBuild.call(this));
};

Arrow.createArrow = function() {
    const arrow = this.host.ownerDocument.createElement('div');
    arrow.className = 'ltc-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    return arrow;
};

Arrow.attachArrow = function() {
    this.state.arrow ||= this.createArrow();
    this.control.append(this.state.arrow);
};

Arrow.afterBuild = function() {
    if (this.arrow && !this.state.arrow?.isConnected)
        this.attachArrow();
    if (!this.arrow && this.state.arrow?.isConnected)
        this.state.arrow.remove();
};

export default Arrow;
