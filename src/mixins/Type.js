import ControlProperty from './factories/ControlProperty.js';
import { writeAttribute } from '../core/shared.js';

const Type = ControlProperty('type');

Type.attributeChanged = function(value) {
    const oldValue = this.type;
    writeAttribute(this.control, 'type', value);
    if (oldValue !== this.type) this.changed('type');
};

export default Type;
