import Attribute from './factories/Attribute.js';
import togglesParts from './factories/togglesParts.js';
import { attributePresence } from '../core/propertyValues.js';
import ArrowPart from '../parts/ArrowPart.js';

function hasArrow() {
    return this.arrow;
}

const Arrow = togglesParts(Attribute('arrow', attributePresence), [ArrowPart], hasArrow);

export default Arrow;
