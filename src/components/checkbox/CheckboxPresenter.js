import ComponentPresenter from '../../core/ComponentPresenter.js';
import Checked from '../../mixins/Checked.js';
import Disabled from '../../mixins/Disabled.js';
import Indeterminate from '../../mixins/Indeterminate.js';
import Name from '../../mixins/Name.js';
import Required from '../../mixins/Required.js';
import Size from '../../mixins/Size.js';
import Value from '../../mixins/Value.js';

export default class CheckboxPresenter extends ComponentPresenter.with(
    Checked,
    Disabled,
    Indeterminate,
    Name,
    Required,
    Size,
    Value,
) {
    constructor(root) {
        super(root);
        this.control = this.root.ownerDocument.createElement('input');
        this.control.setAttribute('type', 'checkbox');
        this.checkIcon = this.root.ownerDocument.createElement('ltc-icon');
        this.checkIcon.setAttribute('library', 'core');
        this.checkIcon.setAttribute('name', 'check');
        this.box = this.root.ownerDocument.createElement('span');
        this.box.className = 'ltc-checkbox-box';

        this.watch('disabled', () => {
            this.control.disabled = this.state.disabled;
        });

        this.watch('checked', () => {
            if (this.state.checked) {
                this.box.append(this.checkIcon);
            } else if (this.checkIcon.isConnected) {
                this.checkIcon.remove();
            }
        });

        this.watch('indeterminate', () => {
            const iconName = this.state.indeterminate ? 'indeterminate' : 'check';
            this.checkIcon.setAttribute('name', iconName);
        });
    }

    get slots() {
        return {
            body: () => this.createBodySlot('label'),
            helpText: null
        };
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.body.prepend(this.box);
        this.body.prepend(this.control);
    }
}
