import Attribute from './factories/Attribute.js';
import togglesParts from './factories/togglesParts.js';
import { attributePresence } from '../core/propertyValues.js';
import RemoveButtonPart from '../parts/RemoveButtonPart.js';

function isRemovable() {
    return this.removable;
}

const Removable = togglesParts(
    Attribute('removable', attributePresence),
    [RemoveButtonPart],
    isRemovable
);

export default Removable;
