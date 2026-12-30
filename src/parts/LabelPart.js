import Part from '../core/Part.js';

export default class LabelPart extends Part {
    static key = 'label';
    static selector = ':scope > label[data-slot="label"]';
    static tagName = 'label';

    static create(presenter) {
        const label = presenter.host.ownerDocument.createElement(this.tagName);
        label.setAttribute('data-slot', 'label');
        return label;
    }

    static bind(presenter, label) {
        const first = label.firstChild;
        const text = first?.nodeType === Node.TEXT_NODE
            ? first
            : presenter.host.ownerDocument.createTextNode('');
        if (!text.parentNode) label.prepend(text);
        presenter.state.labelText = text;
    }

    static attach(presenter, label) {
        presenter.host.prepend(label);
    }
}
