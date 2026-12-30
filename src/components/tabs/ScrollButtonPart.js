import HoverScroller from '../../core/HoverScroller.js';
import Part from '../../core/Part.js';

function forward(host) {
    return host.matches(':dir(rtl)') ? -1 : 1;
}

function hasTabsBefore(host) {
    return Math.abs(host.scrollLeft) > 0;
}

function hasTabsAfter(host) {
    return host.scrollWidth - host.clientWidth - Math.abs(host.scrollLeft) > 1;
}

class ScrollButtonPart extends Part {
    static edge = '';

    static get selector() {
        return `:scope > [data-slot="scroll-${this.edge}"]`;
    }

    static create(presenter) {
        const button = presenter.host.ownerDocument.createElement('div');
        button.setAttribute('aria-hidden', 'true');
        button.dataset.slot = `scroll-${this.edge}`;
        return button;
    }

    static bind(presenter, button) {
        const { host } = presenter;
        presenter.state.tabScroller ??= new HoverScroller(host, 'left');
        presenter.state.tabScroller.bind(
            button,
            () => this.direction * forward(host),
            () => this.canScroll(host)
        );
    }
}

export class ScrollStartPart extends ScrollButtonPart {
    static key = 'scrollStart';
    static edge = 'start';
    static direction = -1;

    static canScroll(host) {
        return hasTabsBefore(host);
    }
}

export class ScrollEndPart extends ScrollButtonPart {
    static key = 'scrollEnd';
    static edge = 'end';
    static direction = 1;

    static canScroll(host) {
        return hasTabsAfter(host);
    }
}
