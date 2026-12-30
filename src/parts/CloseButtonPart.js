import Part from '../core/Part.js';

export default class CloseButtonPart extends Part {
    static key = 'closeButton';
    static selector = ':scope > [data-slot="close"]';

    static create(presenter) {
        const document = presenter.host.ownerDocument;
        const button = document.createElement('ltc-button');
        button.setAttribute('variant', 'icon');
        button.dataset.slot = 'close';
        const icon = document.createElement('ltc-icon');
        icon.setAttribute('library', 'core');
        icon.setAttribute('name', 'close');
        button.append(icon);
        return button;
    }

    static bind(presenter, button) {
        presenter.localize(button, 'close');
    }
}
