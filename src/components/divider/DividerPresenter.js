import ComponentPresenter from '../../core/ComponentPresenter.js';
import { Vertical } from '../../mixins/properties.js';

export default class DividerPresenter extends ComponentPresenter.with(
    Vertical,
) {
    constructor(root) {
        super(root);
        this.watch('vertical', () => {
            const orientation = this.vertical ? 'vertical' : 'horizontal';
            this.root.setAttribute('aria-orientation', orientation);
        });
    }
}
