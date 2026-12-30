import LabelPart from '../parts/LabelPart.js';

const FieldLabel = {
    id: 'FieldLabel',
    parts: { label: LabelPart },

    init() {
        this.watch('label', () => this.updateLabel());
    },

    get hasSlottedLabel() {
        return this.part('label').childElementCount > 0;
    },

    get hasLabel() {
        return this.hasSlottedLabel || Boolean(this.part('label').textContent.trim());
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
        const label = this.part('label');
        if (!this.hasLabel) return label.remove();
        if (this.host.firstElementChild !== label) this.host.prepend(label);
    },
};

export default FieldLabel;
