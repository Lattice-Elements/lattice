import ControlProperty from './factories/ControlProperty.js';

const Type = ControlProperty('type');

Type.attributeChanged = function(value) {
    const oldValue = this.type;
    if (value == null) this.control.removeAttribute('type');
    else this.control.setAttribute('type', value);
    if (oldValue !== this.type) this.changed('type');
};

export default Type;
