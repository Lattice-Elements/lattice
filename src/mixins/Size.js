const Size = {
    id: 'Size',
    props: ['size'],

    init() {
        return { size: 'medium' };
    },

    get size() { return this.state.size; },

    set size(value) {
        if (value === this.state.size) return;
        this.state.size = value;
        this.syncAttributeState('size');
    }
};

export default Size;
