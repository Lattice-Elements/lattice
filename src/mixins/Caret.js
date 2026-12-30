import Attribute from './factories/Attribute.js';
import togglesParts from './factories/togglesParts.js';
import { attributePresence } from '../core/propertyValues.js';
import CaretPart from '../parts/CaretPart.js';

function hasCaret() {
    return this.caret;
}

const Caret = togglesParts(Attribute('caret', attributePresence), [CaretPart], hasCaret);

export default Caret;
