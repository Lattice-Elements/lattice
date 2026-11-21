import Attribute from './factories/Attribute.js';
import { attributePresence } from '../core/propertyValues.js';

const Loading = Attribute('loading', attributePresence);

Loading.init = function() {
    this.watch('loading', () => Loading.sync.call(this));
};

Loading.sync = function() {
    if (this.loading) this.host.setAttribute('aria-busy', 'true');
    if (!this.loading) this.host.removeAttribute('aria-busy');
};

export default Loading;
