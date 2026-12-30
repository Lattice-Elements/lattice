import Part from '../../core/Part.js';

export default class ClearButtonPart extends Part {
    static key = 'clear';
    static selector = ':scope > .ltc-input-clear';

    static container(presenter) {
        return presenter.box;
    }

    static create(presenter) {
        const clear = presenter.host.ownerDocument.createElement('button');
        clear.type = 'button';
        clear.className = 'ltc-input-clear';
        clear.tabIndex = -1;
        clear.append(...presenter.slottedIcon('clear-icon'));
        return clear;
    }

    static bind(presenter, clear) {
        presenter.localize(clear, 'clearEntry');
        clear.addEventListener('click', () => presenter.clearValue());
        const sync = () => presenter.syncClearButton();
        presenter.control.addEventListener('input', sync);
        presenter.watch(['value', 'disabled', 'readonly'], sync);
    }

    static attach(presenter, clear) {
        presenter.control.after(clear);
    }
}
