import ComponentPresenter from '../../core/ComponentPresenter.js';
import { transferChecked } from '../../core/controlState.js';
import { writeAttribute } from '../../core/shared.js';
import ControlValue from '../../mixins/ControlValue.js';
import FormControl from '../../mixins/FormControl.js';
import FormValidity from '../../mixins/FormValidity.js';
import HelpText from '../../mixins/HelpText.js';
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
    FormControl,
    FormValidity,
    HelpText,
    Indeterminate,
    Name,
    Required,
    Size,
    Variant,
    ControlValue,
).proxy('focus', 'blur', 'click') {
    static marker = 'ltc-checkbox';
    static styles = styles;
    static controlSelector = 'input[type="checkbox"]';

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

        this.watch('form', () => this.connected());

        this.handleReset = () => {
            queueMicrotask(() => {
                this.changed('indeterminate');
                this.changed('checked');
            });
        };
    }

    transferControl(provisional, authored) {
        transferChecked(provisional, authored);
    }

    bindControl() {
        this.control.addEventListener('change', () => {
            this.changed('indeterminate');
            this.changed('checked');
        });
    }

    get isSwitch() {
        return this.variant === 'switch';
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

    adopt() {
        const body = this.host.querySelector(':scope > label[data-slot="body"]');
        const control = body?.querySelector(':scope > input[type="checkbox"]');
        if (!body || !control) return false;
        const indeterminate = this.control.indeterminate;
        this.adoptControl(control);
        if (indeterminate) this.control.indeterminate = true;
        this.body = body;
        const box = body.querySelector(':scope > .ltc-checkbox-box');
        if (box) this.box = box;
        const icon = this.box.querySelector(':scope > ltc-icon');
        if (icon) this.checkIcon = icon;
        return true;
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.bindControl();
        if (this.control.parentNode !== this.body)
            this.body.prepend(this.control, this.box);
        this.host.toggleAttribute('checked', this.checked);
        this.updateCheckIcon();
    }

    connected() {
        const form = this.control.form;
        if (form === (this.state.form ?? null)) return;
        this.state.form?.removeEventListener('reset', this.handleReset);
        this.state.form = form;
        form?.addEventListener('reset', this.handleReset);
    }

    disconnected() {
        this.state.form?.removeEventListener('reset', this.handleReset);
        if (this.state.form) this.state.form = null;
    }
}
