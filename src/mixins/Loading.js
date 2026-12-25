import Attribute from './factories/Attribute.js';
import { attributePresence } from '../core/propertyValues.js';
import { writeAttribute } from '../core/shared.js';

const Loading = Attribute('loading', attributePresence);

Loading.init = function() {
    this.watch('loading', () => Loading.afterBuild.call(this));
};

Loading.afterBuild = function() {
    writeAttribute(this.host, 'aria-busy', this.loading ? 'true' : null);
};

export default Loading;
