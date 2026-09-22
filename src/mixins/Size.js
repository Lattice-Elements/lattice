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
        this.sync('Size');
    },

    sync() {
        if (!this.state.built) return;
        this.root.classList.forEach(className => {
            if (className.startsWith('ltc-size-'))
                this.root.classList.remove(className);
        });
        this.root.classList.add(`ltc-size-${this.state.size}`);
    }
};

export default Size;
