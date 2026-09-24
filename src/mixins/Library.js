const Library = {
    id: 'Library',
    props: ['library'],

    init() {
        return { library: 'default' };
    },

    get library() { return this.state.library; },

    set library(value) {
        if (value === this.state.library) return;
        this.state.library = value;
        this.changed('library');
    },
};

export default Library;
