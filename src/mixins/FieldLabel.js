const FieldLabel = {
    id: 'FieldLabel',

    init() {
        this.watch('label', () => this.updateLabel());
        return this.createLabel();
    },

    createLabel() {
        const document = this.host.ownerDocument;
        const label = document.createElement('label');
        label.setAttribute('data-slot', 'label');
        const labelText = document.createTextNode('');
        label.append(labelText);
        return { label, labelText };
    },

    get hasLabel() {
        const { label } = this.state;
        return label.childElementCount > 0 || Boolean(label.textContent.trim());
    },

    updateLabel() {
        if (!this.state.built) return;
        this.state.labelText.data = this.label ?? '';
        this.placeLabel();
    },

    placeLabel() {
        const { label } = this.state;
        if (!this.hasLabel) return label.remove();
        if (this.host.firstElementChild !== label) this.host.prepend(label);
    },
};

export default FieldLabel;
