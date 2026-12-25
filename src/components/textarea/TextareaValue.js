import ControlProperty from '../../mixins/factories/ControlProperty.js';

const TextareaValue = ControlProperty('value');

TextareaValue.attributeChanged = function(value) {
    const oldValue = this.value;
    this.control.defaultValue = value ?? '';
    if (oldValue !== this.value) this.changed('value');
};

export default TextareaValue;
