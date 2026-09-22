const Variant = {
    id: 'Variant',
    props: ['variant'],

    init() {
        return { variant: 'solid' };
    },

    get variant() { return this.state.variant; },

    set variant(value) {
        if (value === this.state.variant) return;
        this.state.variant = value;
        this.sync('Variant');
    },

    sync() {
        if (!this.state.built) return;
        this.root.classList.forEach(className => {
            if (className.startsWith('ltc-variant-'))
                this.root.classList.remove(className);
        });
        this.root.classList.add(`ltc-variant-${this.state.variant}`);
    }
};

export default Variant;
