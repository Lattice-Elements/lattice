const Variant = {
    id: 'Variant',
    props: ['variant'],

    get variant() { return this.state.variant; },

    set variant(value) {
        if (value === this.state.variant) return;
        this.state.variant = value;
        this.syncAttributeState('variant');
    }
};

export default Variant;
