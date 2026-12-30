import Attribute from './factories/Attribute.js';
import { attributePresence } from '../core/propertyValues.js';
import CaretPart from '../parts/CaretPart.js';

const Caret = Attribute('caret', attributePresence);

Caret.parts = { caret: CaretPart };

Caret.init = function() {
    this.watch('caret', () => Caret.afterBuild.call(this));
};

Caret.afterBuild = function() {
    this.togglePart('caret', this.caret);
};

export default Caret;
