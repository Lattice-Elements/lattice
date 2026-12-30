import Part from '../core/Part.js';

export default class ArrowPart extends Part {
    static key = 'arrow';
    static selector = ':scope > .ltc-arrow';

    static container(presenter) {
        return presenter.state.popup;
    }

    static create(presenter) {
        const arrow = presenter.host.ownerDocument.createElement('div');
        arrow.className = 'ltc-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        return arrow;
    }
}
