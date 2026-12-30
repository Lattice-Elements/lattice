import Part from '../../core/Part.js';
import DividerDrag from './DividerDrag.js';

export default class DividerPart extends Part {
    static key = 'divider';
    static selector = ':scope > [role="separator"]';

    static create(presenter) {
        const divider = presenter.host.ownerDocument.createElement('div');
        divider.setAttribute('role', 'separator');
        divider.setAttribute('aria-valuemin', '0');
        divider.setAttribute('aria-valuemax', '100');
        return divider;
    }

    static bind(presenter, divider) {
        presenter.localize(divider, 'resize');
        divider.addEventListener('keydown', event => presenter.handleKeyDown(event));
        presenter.state.drag = new DividerDrag(presenter, divider);
    }
}
