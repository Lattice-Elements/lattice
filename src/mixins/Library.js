const Library = {
    id: 'Library',
    props: ['library'],

    get type() { return this.state.library; },

    set type(value) {
        if (!this.state.built) return;
        if (value === this.state.library) return;
        this.state.library = value;
        this.changed('library');
    },
};

export default Library;
