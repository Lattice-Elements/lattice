const Name = {
    id: 'Name',
    props: ['name'],

    get name() { return this.state.name; },

    set name(value) {
        if (value === this.state.name) return;
        this.state.name = value;
        this.changed('name');
        this.sync('Name');
    },

    sync() {
        if (!this.state.built || !this.control) return;
        if (this.state.name == null) {
            this.control.removeAttribute('name');
        } else {
            this.control.setAttribute('name', this.state.name);
        }
    },
};

export default Name;
