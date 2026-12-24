import { valuesFrom } from './selectValues.js';

const SelectValue = {
    id: 'SelectValue',
    props: ['value'],
    attributes: ['value'],

    attributeChanged(value) {
        this.state.defaultValues = valuesFrom(value, this.multiple);
        this.value = value;
    },

    get value() {
        const values = this.state.values;
        return this.multiple ? [...values] : values[0] ?? '';
    },

    set value(value) {
        this.state.valueSet = true;
        this.selectValues(valuesFrom(value, this.multiple));
    },
};

export default SelectValue;
