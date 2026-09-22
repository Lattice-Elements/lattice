const Vertical = {
    id: 'Vertical',
    props: ['vertical'],

    init() {
        return { vertical: false };
    },

    get vertical() { return this.state.vertical; },

    set vertical(value) {
        value = Boolean(value) || value === '';
        if (value === this.state.vertical) return;
        this.state.vertical = value;
    },
};

export default Vertical;
