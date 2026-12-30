import Part from '../../core/Part.js';

export default class TooltipPart extends Part {
    static key = 'tooltip';
    static selector = ':scope > output';

    static container(presenter) {
        return presenter.state.box;
    }

    static create(presenter) {
        const tooltip = presenter.host.ownerDocument.createElement('output');
        tooltip.ariaHidden = 'true';
        return tooltip;
    }
}
