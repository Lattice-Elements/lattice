import { booleanValue } from '../core/propertyValues.js';

const ControlDisabled = {
    id: 'ControlDisabled',
    props: ['disabled'],

    get disabled() {
        return booleanValue.read(this.control.disabled);
    },

    set disabled(value) {
        const oldValue = booleanValue.read(this.control.disabled);
        this.control.disabled = booleanValue.write(value);
        this.host.toggleAttribute('disabled', this.control.disabled);
        if (oldValue !== booleanValue.read(this.control.disabled))
            this.changed('disabled');
    },
};

export default ControlDisabled;
