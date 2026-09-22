const Checked = {
    id: 'Checked',
    props: ['checked'],

    get checked() { return this.state.checked || this.control?.checked; },

    set checked(value) {
        if (!this.state.built) return;
        const target = this.control || this.state;
        if (value === target.checked) return;
        target.checked = value;
        this.changed('checked');
    },
};

export default Checked;
