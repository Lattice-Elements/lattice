const Value = {
    id: 'Value',
    props: ['value'],

    get value() { return this.control.value; },

    set value(value) {
        if (value === this.control.value) return;
        this.control.value = value;
    },
};

export default Value;
