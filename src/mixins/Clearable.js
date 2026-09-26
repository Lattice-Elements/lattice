const Clearable = {
    id: 'Clearable',
    props: ['clearable'],

    init() {
        return { clearable: false };
    },

    get clearable() { return this.state.clearable; },

    set clearable(value) {
        value = Boolean(value) || value === '';
        if (value === this.state.clearable) return;
        this.state.clearable = value;
        this.changed('clearable');
    }
};

export default Clearable;
