import ControlProperty from './factories/ControlProperty.js';
import { writeAttribute } from '../core/shared.js';

const ControlValue = ControlProperty('value');

ControlValue.attributeChanged = function(value) {
    const oldValue = this.value;
    writeAttribute(this.control, 'value', value);
    if (oldValue !== this.value) this.changed('value');
};

export default ControlValue;
