import ComponentPresenter from '../../core/ComponentPresenter.js';
import { uniqueId, writeAttribute } from '../../core/shared.js';
import {
    Disabled,
    Label,
    ReflectedName,
    ReflectedRequired,
    Size,
    Value,
} from '../../mixins/properties.js';
import surfaceStyles from '../button/buttonSurface.css';
import { closestRadio, radiosIn, radioValue } from './radioItems.js';
import styles from './radioGroup.css';

let generatedNames = 0;

export default class RadioGroupPresenter extends ComponentPresenter.with(
    Disabled,
    Label,
    ReflectedName,
    ReflectedRequired,
    Size,
    Value,
) {
    static marker = 'ltc-radio-group';
    static styles = [surfaceStyles, styles];

    constructor(host) {
        super(host);
        this.state.generatedName = `ltc-radio-group-${++generatedNames}`;
        this.state.labelText = host.ownerDocument.createTextNode('');
        this.watch('value', () => this.syncChecked());
        this.watch(['name', 'required'], () => this.syncRadios());
        this.watch('disabled', () => this.syncDisabled());
        this.watch('label', () => this.updateLabel());
        host.addEventListener('input', event => this.handleInput(event));
        this.handleReset = () => queueMicrotask(() => this.reset());
    }

    get slots() {
        return {
            label: () => this.createLabel(),
            body: () => this.createBodySlot('fieldset'),
            'help-text': null,
        };
    }

    get managedChildNodes() {
        return [this.state.label, this.body];
    }

    get radios() {
        if (!this.body) return [];
        return radiosIn(this.body);
    }

    get helpText() {
        return this.host.querySelector(':scope > [data-slot="help-text"]');
    }

    get radioName() {
        if (!this.state.form) return this.state.generatedName;
        return this.name ?? this.state.generatedName;
    }

    createLabel() {
        const document = this.host.ownerDocument;
        const label = document.createElement('div');
        label.setAttribute('data-slot', 'label');
        label.id = uniqueId(document, 'ltc-radio-group-label');
        label.append(this.state.labelText);
        this.state.label = label;
        return label;
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'radiogroup');
        this.body.setAttribute('role', 'presentation');
        this.updateLabel();
        this.describeWithHelpText();
        this.syncDisabled();
        this.syncRadios();
        this.syncChecked();
        this.state.defaultValue = this.value;
    }

    updateLabel() {
        const label = this.state.label;
        if (!label) return;
        this.state.labelText.data = this.label ?? '';
        label.hidden = !label.textContent.trim();
        writeAttribute(this.host, 'aria-labelledby', label.hidden ? null : label.id);
    }

    describeWithHelpText() {
        const helpText = this.helpText;
        if (!helpText) return;
        helpText.id ||= uniqueId(this.host.ownerDocument, 'ltc-radio-group-help-text');
        this.host.setAttribute('aria-describedby', helpText.id);
    }

    syncDisabled() {
        if (!this.body) return;
        this.body.disabled = this.disabled;
    }

    syncRadios() {
        for (const radio of this.radios) {
            radio.name = this.radioName;
            radio.required = this.required;
        }
    }

    syncChecked() {
        for (const radio of this.radios)
            radio.checked = radioValue(radio) === this.value;
    }

    handleInput(event) {
        const radio = closestRadio(event.target);
        if (!radio || !this.body.contains(radio)) return;
        this.value = radioValue(radio);
    }

    reset() {
        this.value = this.state.defaultValue;
        this.syncChecked();
    }

    connected() {
        const form = this.host.closest('form');
        form?.addEventListener('reset', this.handleReset);
        if (form === this.state.form) return;
        this.state.form?.removeEventListener('reset', this.handleReset);
        this.state.form = form;
        this.syncRadios();
    }

    disconnected() {
        this.state.form?.removeEventListener('reset', this.handleReset);
    }
}
