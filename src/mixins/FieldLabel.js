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

    adoptLabel() {
        const existing = this.host.querySelector(':scope > label[data-slot="label"]');
        if (!existing) return null;
        this.state.label = existing;
        const first = existing.firstChild;
        const labelText = first?.nodeType === Node.TEXT_NODE
            ? first
            : this.host.ownerDocument.createTextNode('');
        if (!labelText.parentNode) existing.prepend(labelText);
        this.state.labelText = labelText;
        return existing;
    },

    get hasSlottedLabel() {
        return this.state.label.childElementCount > 0;
    },

    get hasLabel() {
        const { label } = this.state;
        return this.hasSlottedLabel || Boolean(label.textContent.trim());
    },

    updateLabel() {
        if (!this.state.built) return;
        if (this.hasSlottedLabel) {
            this.state.labelText.data = '';
            return this.placeLabel();
        }
        if (this.label != null || !this.shouldAdopt())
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
