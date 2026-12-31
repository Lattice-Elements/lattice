import ComponentPresenter from '../../core/ComponentPresenter.js';
import { transferChecked } from '../../core/controlState.js';
import { writeAttribute } from '../../core/shared.js';
import FormControl from '../../mixins/FormControl.js';
import FormValidity from '../../mixins/FormValidity.js';
import {
    Checked,
    Disabled,
    Name,
    Pill,
    Required,
    Size,
    Value,
    Variant,
} from '../../mixins/properties.js';
import surfaceStyles from '../button/buttonSurface.css';
import styles from './radio.css';

export default class RadioPresenter extends ComponentPresenter.with(
    Checked,
    Disabled,
    FormControl,
    FormValidity,
    Name,
    Pill,
    Required,
    Size,
    Value,
    Variant,
).proxy('focus', 'blur', 'click') {
    static marker = 'ltc-radio';
    static styles = [surfaceStyles, styles];
    static controlSelector = 'input[type="radio"]';

    constructor(host) {
        super(host);
        const document = host.ownerDocument;
        this.control = document.createElement('input');
        this.control.type = 'radio';
        this.state.label = document.createElement('label');
        this.state.content = document.createElement('span');
        this.state.content.dataset.slot = 'body';
        this.watch('disabled', () => { this.control.disabled = this.disabled; });
        this.watch('value', () => writeAttribute(this.control, 'value', this.value));
    }

    transferControl(provisional, authored) {
        transferChecked(provisional, authored);
    }

    get slots() {
        return {
            prefix: null,
            body: null,
            suffix: null,
        };
    }

    get managedChildNodes() {
        return [this.state.label];
    }

    attach(key, ...nodes) {
        this.state.content.append(...nodes);
    }

    adopt() {
        const label = this.host.querySelector(':scope > label');
        const control = label?.querySelector(':scope > input[type="radio"]');
        const content = label?.querySelector(':scope > [data-slot="body"]');
        if (!control || !content) return false;
        this.adoptControl(control);
        this.state.label = label;
        this.state.content = content;
        return true;
    }

    build() {
        if (this.state.built) return;
        super.build();
        if (this.control.parentNode !== this.state.label)
            this.state.label.prepend(this.control);
        if (this.state.content.parentNode !== this.state.label)
            this.state.label.append(this.state.content);
        if (this.state.label.parentNode !== this.host)
            this.appendToHost(this.state.label);
    }
}
