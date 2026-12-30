import Part from '../core/Part.js';

export default class CaretPart extends Part {
    static key = 'caret';
    static selector = ':scope > .ltc-caret';

    static container(presenter) {
        return presenter.control;
    }

    static create(presenter) {
        const caret = presenter.host.ownerDocument.createElement('span');
        caret.className = 'ltc-caret';
        caret.textContent = '▾';
        caret.setAttribute('aria-hidden', 'true');
        return caret;
    }
}
