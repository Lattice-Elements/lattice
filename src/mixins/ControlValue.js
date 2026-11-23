import ControlProperty from './factories/ControlProperty.js';

const ControlValue = ControlProperty('value');

ControlValue.attributeChanged = function(value) {
    const oldValue = this.value;
    if (value == null) this.control.removeAttribute('value');
    else this.control.setAttribute('value', value);
    if (oldValue !== this.value) this.changed('value');
};

export default ControlValue;
