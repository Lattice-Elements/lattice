const Name = {
    id: 'name',
    props: ['name'],

    get name() { return this.state.name; },

    set name(value) {
        if (!this.state.built) return;
        if (value === this.state.name) return;
        this.state.name = value;
        this.changed('name');
        this.sync('Name');
    },

    sync() {
        if (!this.state.built || !this.control) return;
        this.control.name = this.state.name;
    },
};

export default Name;
