import Attribute from './factories/Attribute.js';
import { attributePresence } from '../core/propertyValues.js';

const Loading = Attribute('loading', attributePresence);

Loading.init = function() {
    this.watch('loading', () => Loading.afterBuild.call(this));
};

Loading.afterBuild = function() {
    if (this.loading) this.host.setAttribute('aria-busy', 'true');
    if (!this.loading) this.host.removeAttribute('aria-busy');
};

export default Loading;
