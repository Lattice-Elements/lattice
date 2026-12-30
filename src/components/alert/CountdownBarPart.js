import Part from '../../core/Part.js';

export default class CountdownBarPart extends Part {
    static key = 'countdownBar';
    static selector = ':scope > [data-slot="countdown"]';

    static create(presenter) {
        const document = presenter.host.ownerDocument;
        const bar = document.createElement('div');
        bar.setAttribute('data-slot', 'countdown');
        bar.setAttribute('aria-hidden', 'true');
        bar.append(document.createElement('div'));
        return bar;
    }
}
