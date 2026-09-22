const Disabled = {
    id: 'Disabled',
    props: ['disabled'],

    init() {
        return { disabled: false };
    },

    get disabled() { return this.state.disabled; },

    set disabled(value) {
        value = Boolean(value) || value === '';
        if (value === this.state.disabled) return;
        this.state.disabled = value;
        this.changed('disabled');
    }
};

export default Disabled;
