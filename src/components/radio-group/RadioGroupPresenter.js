import ComponentPresenter from '../../core/ComponentPresenter.js';
import { writeAttribute } from '../../core/shared.js';
import HelpText from '../../mixins/HelpText.js';
import {
    Disabled,
    Label,
    ReflectedForm,
    ReflectedName,
    ReflectedRequired,
    Size,
    Value,
} from '../../mixins/properties.js';
import surfaceStyles from '../button/buttonSurface.css';
import GroupLabelPart from './GroupLabelPart.js';
import { closestRadio, isButtonRadio, radiosIn, radioValue } from './radioItems.js';
import styles from './radioGroup.css';

let generatedNames = 0;

export default class RadioGroupPresenter extends ComponentPresenter.with(
    Disabled,
    HelpText,
    Label,
    ReflectedForm,
    ReflectedName,
    ReflectedRequired,
    Size,
    Value,
) {
    static marker = 'ltc-radio-group';
    static styles = [surfaceStyles, styles];
    static parts = { ...super.parts, label: GroupLabelPart };

    static get getters() {
        return ['validity', 'validationMessage', 'willValidate'];
    }

    static get methods() {
        return ['checkValidity', 'focus', 'reportValidity', 'setCustomValidity'];
    }

    constructor(host) {
        super(host);
        this.state.generatedName = `ltc-radio-group-${++generatedNames}`;
        this.state.form = null;
        this.watch('value', () => this.syncChecked());
        this.watch(['name', 'required', 'form'], () => this.syncRadios());
        this.watch('form', () => this.updateFormOwner());
        this.watch('disabled', () => this.syncDisabled());
        this.watch('label', () => this.updateLabel());
        host.addEventListener('input', event => this.handleInput(event));
        this.handleReset = () => queueMicrotask(() => this.reset());
    }

    get slots() {
        return {
            label: () => this.part('label'),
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

    get validationTarget() {
        const radios = this.radios;
        return radios.find(radio => !radio.disabled) ?? radios[0] ?? null;
    }

    get focusTarget() {
        const radios = this.radios;
        return radios.find(radio => radio.checked && !radio.disabled)
            ?? radios.find(radio => !radio.disabled)
            ?? null;
    }

    get form() {
        const id = this.host.getAttribute('form');
        if (id === null) return this.host.closest('form');
        const form = this.host.getRootNode().getElementById?.(id);
        return form?.localName === 'form' ? form : null;
    }

    set form(value) {
        writeAttribute(this.host, 'form', value);
    }

    get validity() {
        return this.validationTarget?.validity ?? null;
    }

    get validationMessage() {
        return this.validationTarget?.validationMessage ?? '';
    }

    get willValidate() {
        return this.validationTarget?.willValidate ?? false;
    }

    get radioName() {
        if (!this.state.form) return this.state.generatedName;
        return this.name ?? this.state.generatedName;
    }

    adopt() {
        const body = this.host.querySelector(':scope > fieldset[data-slot="body"]');
        if (!body) return false;
        this.body = body;
        return true;
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'radiogroup');
        this.body.setAttribute('role', 'presentation');
        this.placePart('label');
        this.updateLabel();
        this.syncDisabled();
        const radios = this.radios;
        this.syncRadios(radios);
        this.syncButtonLayout(radios);
        this.syncChecked(radios);
        this.state.defaultValue = this.value;
    }

    get hasSlottedLabel() {
        return this.state.label.childElementCount > 0;
    }

    get hasLabel() {
        const { label } = this.state;
        return this.hasSlottedLabel || Boolean(label.textContent.trim());
    }

    updateLabel() {
        const label = this.state.label;
        if (!label) return;
        this.state.labelText.data = this.hasSlottedLabel ? '' : (this.label ?? '');
        label.hidden = !this.hasLabel;
        writeAttribute(this.host, 'aria-labelledby', label.hidden ? null : label.id);
    }

    checkValidity() {
        return this.validationTarget?.checkValidity() ?? true;
    }

    focus(options) {
        this.focusTarget?.focus(options);
    }

    reportValidity() {
        return this.validationTarget?.reportValidity() ?? true;
    }

    setCustomValidity(message) {
        this.state.customValidity = message ?? '';
        this.syncCustomValidity();
    }

    syncCustomValidity() {
        const target = this.validationTarget;
        for (const radio of this.radios) {
            const message = radio === target ? (this.state.customValidity ?? '') : '';
            radio.setCustomValidity(message);
        }
    }

    syncDisabled() {
        if (!this.body) return;
        this.body.disabled = this.disabled;
    }

    syncRadios(radios = this.radios) {
        for (const radio of radios) {
            radio.name = this.radioName;
            radio.required = this.required;
            radio.form = this.host.getAttribute('form');
        }
        if (this.state.customValidity) this.syncCustomValidity();
    }

    syncButtonLayout(radios) {
        this.body.toggleAttribute('data-buttons', radios.some(isButtonRadio));
    }

    syncChecked(radios = this.radios) {
        for (const radio of radios)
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
        this.updateFormOwner();
    }

    updateFormOwner() {
        const form = this.form;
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
