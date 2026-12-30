import Attribute from './factories/Attribute.js';
import togglesParts from './factories/togglesParts.js';
import { attributePresence } from '../core/propertyValues.js';
import CloseButtonPart from '../parts/CloseButtonPart.js';

function isClosable() {
    return this.closable;
}

const Closable = togglesParts(
    Attribute('closable', attributePresence),
    [CloseButtonPart],
    isClosable
);

export default Closable;
