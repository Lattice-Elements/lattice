import CloseButtonPart from '../../parts/CloseButtonPart.js';

export default class TabCloseButtonPart extends CloseButtonPart {
    static create(presenter) {
        const button = presenter.host.ownerDocument.createElement('span');
        button.dataset.slot = 'close';
        button.setAttribute('aria-hidden', 'true');
        return button;
    }

    static bind() {}
}
