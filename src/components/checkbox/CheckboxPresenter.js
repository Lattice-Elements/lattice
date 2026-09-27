import ComponentPresenter from '../../core/ComponentPresenter.js';
import {
    Checked,
    ControlDisabled,
    DefaultChecked,
    Indeterminate,
    Name,
    Required,
    Size,
    Value,
} from '../../mixins/properties.js';

export default class CheckboxPresenter extends ComponentPresenter.with(
    Checked,
    ControlDisabled,
    DefaultChecked,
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

        this.watch('checked', () => {
            this.root.toggleAttribute('checked', this.checked);
            if (this.checked) {
                this.box.append(this.checkIcon);
            } else if (this.checkIcon.isConnected) {
                this.checkIcon.remove();
            }
        });

        this.watch('defaultChecked', () => {
            this.root.toggleAttribute('default-checked', this.defaultChecked);
            this.changed('checked');
        });

        this.watch('indeterminate', () => {
            const iconName = this.indeterminate ? 'indeterminate' : 'check';
            this.checkIcon.setAttribute('name', iconName);
        });

        this.control.addEventListener('change', () => {
            this.changed('indeterminate');
            this.changed('checked');
        });

        this.handleReset = () => {
            queueMicrotask(() => {
                this.changed('indeterminate');
                this.changed('checked');
            });
        };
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
        this.body.prepend(this.box, this.control);
    }

    connected() {
        const form = this.control.form;
        if (form === this.form) return;
        this.form?.removeEventListener('reset', this.handleReset);
        this.form = form;
        this.form?.addEventListener('reset', this.handleReset);
    }

    disconnected() {
        this.form?.removeEventListener('reset', this.handleReset);
        this.form = null;
    }
}
