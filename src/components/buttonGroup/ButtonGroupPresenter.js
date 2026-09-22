import ComponentPresenter from '../../core/ComponentPresenter.js';
import Label from '../../mixins/Label.js';

export default class ButtonGroupPresenter extends ComponentPresenter.with(
    Label,
) {
    constructor(root) {
        super(root);
        this.watch('label', () => {
            this.root.setAttribute('aria-label', this.state.label);
        });
    }
};
