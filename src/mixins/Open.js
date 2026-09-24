const Open = {
    id: 'Open',
    props: ['open'],

    init() {
        return { open: false };
    },

    get open() { return this.state.open; },

    set open(value) {
        value = Boolean(value) || value === '';
        if (value === this.state.open) return;
        this.state.open = value;
        this.changed('open');
        this.sync('Open');
    },

    sync() {
        if (!this.state.built || !this.control) return;
        this.control.open = this.state.open;
    },
};

export default Open;
