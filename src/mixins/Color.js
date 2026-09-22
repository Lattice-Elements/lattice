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
        this.sync('Color');
    },

    sync() {
        if (!this.state.built) return;
        this.root.classList.forEach(className => {
            if (className.startsWith('ltc-color-'))
                this.root.classList.remove(className);
        });
        this.root.classList.add(`ltc-color-${this.state.color}`);
    }
};

export default Color;
