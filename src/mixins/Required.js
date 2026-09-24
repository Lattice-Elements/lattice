const Required = {
    id: 'Required',
    props: ['required'],

    init() {
        return { required: false };
    },

    get required() { return this.state.required; },

    set required(value) {
        value = Boolean(value) || value === '';
        if (value === this.state.required) return;
        this.state.required = value;
        this.changed('required');
    }
};

export default Required;
