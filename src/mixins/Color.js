const Color = {
    id: 'Color',
    props: ['color'],

    init() {
        return { color: 'default' };
    },

    get color() { return this.state.color; },

    set color(value) {
        if (value === this.state.color) return;
        this.state.color = value;
        this.syncAttributeState('color');
    }
};

export default Color;
