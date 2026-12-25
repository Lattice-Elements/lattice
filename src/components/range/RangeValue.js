import ControlProperty from '../../mixins/factories/ControlProperty.js';
import { numberValue } from '../../core/propertyValues.js';
import { writeAttribute } from '../../core/shared.js';

export const DEFAULT_RANGE_VALUE = '0';

const RangeValue = ControlProperty('value', numberValue(0));

RangeValue.attributeChanged = function(value) {
    const oldValue = this.value;
    writeAttribute(this.control, 'value', value ?? DEFAULT_RANGE_VALUE);
    if (oldValue !== this.value) this.changed('value');
};

export default RangeValue;
