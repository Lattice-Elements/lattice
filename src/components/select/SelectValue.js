import { sameValues, toggled, valuesFrom } from './selectValues.js';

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

    adoptInitialValues() {
        if (this.state.valueSet) return;
        const values = this.mode.choices
            .filter(choice => choice.selected || choice.checked)
            .map(choice => choice.value ?? '');
        this.state.values = this.multiple ? values : values.slice(0, 1);
        this.state.defaultValues = this.state.values;
    },

    selectValues(values) {
        if (sameValues(values, this.state.values)) return;
        this.state.values = values;
        this.changed('value');
    },

    commitValues(values) {
        if (sameValues(values, this.state.values)) return;
        this.selectValues(values);
        this.emit('input');
        this.emit('change');
    },

    choose(choice) {
        const value = choice.value ?? '';
        if (this.multiple) return this.commitValues(toggled(this.state.values, value));
        this.commitValues([value]);
        this.hide();
        this.focusTrigger();
    },

    removeChoice(choice) {
        const value = choice.value ?? '';
        this.commitValues(this.state.values.filter(selected => selected !== value));
        this.focusTrigger();
    },

    clear() {
        this.selectValues([]);
        this.emit('ltc-clear');
        this.emit('input');
        this.emit('change');
        this.focusTrigger();
    },

    resetValues() {
        this.selectValues(this.state.defaultValues);
    },
};

export default SelectValue;
