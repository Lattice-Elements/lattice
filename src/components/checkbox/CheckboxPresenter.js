import ComponentPresenter from '../../core/ComponentPresenter.js';
import { uniqueId, writeAttribute } from '../../core/shared.js';
import ControlValue from '../../mixins/ControlValue.js';
import {
    Checked,
    ControlDisabled,
    DefaultChecked,
    Indeterminate,
    Name,
    Required,
    Size,
    Variant,
} from '../../mixins/properties.js';
import styles from './checkbox.css';

export default class CheckboxPresenter extends ComponentPresenter.with(
    Checked,
    ControlDisabled,
    DefaultChecked,
    Indeterminate,
    Name,
    Required,
    Size,
    Variant,
    ControlValue,
).proxy('focus', 'blur', 'click') {
    static marker = 'ltc-checkbox';
    static styles = styles;

    static get getters() {
        return ['control'];
    }

    constructor(host) {
        super(host);
        this.control = this.host.ownerDocument.createElement('input');
        this.control.setAttribute('type', 'checkbox');
        this.checkIcon = this.host.ownerDocument.createElement('ltc-icon');
        this.checkIcon.setAttribute('library', 'core');
        this.checkIcon.setAttribute('name', 'check');
        this.box = this.host.ownerDocument.createElement('span');
        this.box.className = 'ltc-checkbox-box';

        this.watch('checked', () => {
            if (this.checked && this.indeterminate)
                this.indeterminate = false;
            this.host.toggleAttribute('checked', this.checked);
            this.updateCheckIcon();
        });

        this.watch('defaultChecked', () => {
            this.host.toggleAttribute('default-checked', this.defaultChecked);
            this.changed('checked');
        });

        this.watch('indeterminate', () => {
            if (this.indeterminate && this.checked)
                this.checked = false;
            this.host.toggleAttribute('indeterminate', this.indeterminate);
            const iconName = this.indeterminate ? 'indeterminate' : 'check';
            this.checkIcon.setAttribute('name', iconName);
            this.updateCheckIcon();
        });

        this.watch('variant', () => {
            writeAttribute(this.control, 'role', this.isSwitch ? 'switch' : null);
            this.updateCheckIcon();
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

    get isSwitch() {
        return this.variant === 'switch';
    }

    get helpText() {
        return this.host.querySelector(':scope > [data-slot="help-text"]');
    }

    updateCheckIcon() {
        if (this.isSwitch) return this.checkIcon.remove();
        if (this.checked || this.indeterminate)
            return this.box.append(this.checkIcon);
        this.checkIcon.remove();
    }

    get slots() {
        return {
            body: () => this.createBodySlot('label'),
            'help-text': null
        };
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.body.prepend(this.box, this.control);
        this.describeWithHelpText();
    }

    describeWithHelpText() {
        const helpText = this.helpText;
        if (!helpText) return;
        helpText.id ||= uniqueId(this.host.ownerDocument, 'ltc-checkbox-help-text');
        this.control.setAttribute('aria-describedby', helpText.id);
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
