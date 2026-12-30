import Part from '../core/Part.js';

export default class RemoveButtonPart extends Part {
    static key = 'removeButton';
    static selector = ':scope > [data-slot="remove"]';

    static create(presenter) {
        const document = presenter.host.ownerDocument;
        const button = document.createElement('ltc-button');
        button.setAttribute('variant', 'icon');
        button.dataset.slot = 'remove';
        const icon = document.createElement('ltc-icon');
        icon.setAttribute('library', 'core');
        icon.setAttribute('name', 'close');
        button.append(icon);
        return button;
    }

    static bind(presenter, button) {
        presenter.localize(button, 'remove');
        button.addEventListener('click', () => presenter.emit('ltc-remove'));
    }
}
