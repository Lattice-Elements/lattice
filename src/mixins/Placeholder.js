const Placeholder = {
    id: 'Placeholder',
    props: ['placeholder'],

    get placeholder() { return this.state.placeholder; },

    set placeholder(value) {
        if (value === this.state.placeholder) return;
        this.state.placeholder = value;
        this.changed('placeholder');
        this.sync('Placeholder');
    },

    sync() {
        if (!this.state.built || !this.control) return;
        if (this.state.placeholder == null) {
            this.control.removeAttribute('placeholder');
        } else {
            this.control.setAttribute('placeholder', this.state.placeholder);
        }
    },
};

export default Placeholder;
