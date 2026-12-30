import Part from '../core/Part.js';

export default class SpinnerPart extends Part {
    static key = 'spinner';
    static selector = ':scope > .ltc-loading-spinner';

    static create(presenter) {
        const spinner = presenter.host.ownerDocument.createElement('ltc-icon');
        spinner.className = 'ltc-loading-spinner';
        spinner.setAttribute('library', 'core');
        spinner.setAttribute('name', 'spinner');
        return spinner;
    }

    static attach(presenter, spinner) {
        this.container(presenter).prepend(spinner);
    }
}
