const Label = {
    id: 'Label',
    props: ['label'],

    get label() { return this.state.label; },

    set label(value) {
        if (!this.state.built) return;
        if (value === this.state.label) return;
        this.state.label = value;
        this.changed('label');
    },
};

export default Label;
