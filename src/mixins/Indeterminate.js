const Indeterminate = {
    id: 'Indeterminate',
    props: ['indeterminate'],

    get indeterminate() {
        return this.state.indeterminate || this.control?.indeterminate;
    },

    set indeterminate(value) {
        const target = this.control || this.state;
        if (value === target.indeterminate) return;
        target.indeterminate = value;
        this.changed('indeterminate');
    },
};

export default Indeterminate;
