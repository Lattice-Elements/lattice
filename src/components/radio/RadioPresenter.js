import ComponentPresenter from '../../core/ComponentPresenter.js';
import { writeAttribute } from '../../core/shared.js';
import FormControl from '../../mixins/FormControl.js';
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
    Name,
    Pill,
    Required,
    Size,
    Value,
    Variant,
).proxy('focus', 'blur', 'click') {
    static marker = 'ltc-radio';
    static styles = [surfaceStyles, styles];

    constructor(host) {
        super(host);
        const document = host.ownerDocument;
        this.control = document.createElement('input');
        this.control.type = 'radio';
        this.state.label = document.createElement('label');
        this.watch('disabled', () => { this.control.disabled = this.disabled; });
        this.watch('value', () => writeAttribute(this.control, 'value', this.value));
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
        this.state.label.append(...nodes);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.state.label.prepend(this.control);
        this.appendToHost(this.state.label);
    }
}
