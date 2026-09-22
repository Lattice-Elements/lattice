const Type = {
    id: 'Type',
    props: ['type'],

    get type() { return this.state.type; },

    set type(value) {
        if (!this.state.built) return;
        if (value === this.state.type) return;
        this.state.type = value;
        this.changed('type');
        this.sync('Type');
    },

    sync() {
        if (!this.state.built || !this.control) return;
        this.control.type = this.state.type;
    },
};

export default Type;
