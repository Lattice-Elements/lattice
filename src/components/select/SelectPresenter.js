import { resolveItems } from '../../core/provision.js';
import { uniqueId } from '../../core/shared.js';
import Clearable from '../../mixins/Clearable.js';
import FieldLabel from '../../mixins/FieldLabel.js';
import Localized from '../../mixins/Localized.js';
import {
    Label, LabelPosition, MaxOptionsVisible, Multiple, ReflectedName,
    ReflectedRequired, SelectPlaceholder, Size, Tags,
} from '../../mixins/properties.js';
import PanelPresenter from '../dropdown/PanelPresenter.js';
import { displayNodes } from './selectDisplay.js';
import SelectForm from './SelectForm.js';
import { selectModeFor, selectModeForItems } from './selectModes.js';
import SelectValue from './SelectValue.js';
import { sameValues, toggled } from './selectValues.js';
import styles from './select.css';

const TAG_REMOVE_SELECTOR = '.ltc-tag > [data-slot="remove"]';

export default class SelectPresenter extends PanelPresenter.with(
    Clearable,
    FieldLabel,
    Label,
    LabelPosition,
    Localized,
    MaxOptionsVisible,
    Multiple,
    ReflectedName,
    ReflectedRequired,
    SelectPlaceholder,
    SelectValue,
    Size,
    Tags,
) {
    static marker = 'ltc-select';
    static styles = styles;

    static get methods() {
        return [
            ...super.methods, 'focus', 'blur', 'provision',
            'checkValidity', 'reportValidity', 'setCustomValidity',
        ];
    }

    static get getters() {
        return ['form', 'validity', 'validationMessage', 'willValidate'];
    }

    constructor(host) {
        super(host);
        Object.assign(this.state, { values: [], defaultValues: [], helpText: [] });
        this.state.form = new SelectForm(this, host.attachInternals());
        this.createTrigger();
        this.watch(
            ['placeholder', 'maxOptionsVisible', 'tags', 'size', 'disabled'],
            () => this.updateDisplay()
        );
        this.watch(['name', 'required'], () => this.updateForm());
        this.watch(['clearable', 'disabled'], () => this.updateControls());
        this.watch('multiple', () => this.updateMultiple());
        this.watch('value', () => this.applyValue());
        host.addEventListener('click', event => this.handleClick(event));
        host.addEventListener('keydown', event => this.handleKeyDown(event));
        host.addEventListener('ltc-select', event => this.handleChoice(event));
    }

    get trigger() {
        return this.state.trigger;
    }

    get mode() {
        return this.state.mode ?? null;
    }

    get popupKind() {
        return this.mode.popupKind;
    }

    get inactive() {
        return this.disabled || Boolean(this.state.formDisabled);
    }

    get form() {
        return this.state.form.internals.form;
    }

    get validity() {
        return this.state.form.internals.validity;
    }

    get validationMessage() {
        return this.state.form.internals.validationMessage;
    }

    get willValidate() {
        return this.state.form.internals.willValidate;
    }

    get slots() {
        return {
            label: () => this.state.label,
            prefix: null,
            suffix: null,
            'help-text': null,
            body: null,
        };
    }

    get managedChildNodes() {
        return [this.state.popup, this.state.label, this.state.trigger];
    }

    static {
        Object.assign(this.prototype.attach, {
            label(nodes) { this.appendToHost(...nodes); },
            prefix(nodes) { this.state.trigger.prepend(...nodes); },
            suffix(nodes) { this.state.trigger.append(...nodes); },
            'help-text'(nodes) { this.state.helpText = nodes; },
            body(nodes) { this.mode.list.append(...nodes); },
        });
    }

    attach(key, ...nodes) {
        this.attach[key].call(this, nodes);
    }

    createTrigger() {
        const document = this.host.ownerDocument;
        this.state.label.id = uniqueId(document, 'ltc-select-label');
        const trigger = document.createElement('div');
        trigger.className = 'ltc-select-combobox';
        const display = document.createElement('span');
        display.className = 'ltc-select-display';
        const clear = document.createElement('button');
        clear.type = 'button';
        clear.className = 'ltc-select-clear';
        clear.tabIndex = -1;
        trigger.append(display, clear);
        Object.assign(this.state, { trigger, display, clear });
    }

    build() {
        if (this.state.built) return;
        const Mode = selectModeFor([...this.host.children]);
        this.state.mode = new Mode(this);
        this.state.popup.append(this.mode.list);
        super.build();
        this.localize(this.state.clear, 'clearEntry');
        this.state.popup.before(this.trigger, ...this.state.helpText);
        this.updateLabel();
        this.describeWithHelpText();
        this.mode.prepareTrigger();
        this.adoptInitialValues();
        this.applyValue();
        this.updateControls();
        if (this.state.provision) this.applyProvision();
    }

    connected() {
        super.connected();
        if (!this.state.reconnecting) return;
        this.state.reconnecting = false;
        this.linkLabels();
    }

    disconnected() {
        super.disconnected();
        this.state.reconnecting = this.built;
    }

    provision(provision) {
        this.state.provision = provision;
        if (this.built) this.applyProvision();
    }

    applyProvision() {
        const items = resolveItems(this.state.provision.items);
        const Mode = selectModeForItems(items);
        this.replaceMode(new Mode(this));
        this.mode.provision({ ...this.state.provision, items });
        this.adoptInitialValues();
        this.applyValue();
    }

    replaceMode(mode) {
        this.hide();
        this.mode.list.replaceWith(mode.list);
        this.state.mode = mode;
        this.prepareTrigger();
        mode.prepareTrigger();
    }

    describeWithHelpText() {
        const [helpText] = this.state.helpText;
        if (!helpText) return;
        helpText.id ||= uniqueId(this.host.ownerDocument, 'ltc-select-help-text');
        this.trigger.setAttribute('aria-describedby', helpText.id);
    }

    adoptInitialValues() {
        if (this.state.valueSet) return;
        const values = this.mode.choices
            .filter(choice => choice.selected || choice.checked)
            .map(choice => choice.value ?? '');
        this.state.values = this.multiple ? values : values.slice(0, 1);
        this.state.defaultValues = this.state.values;
    }

    selectValues(values) {
        if (sameValues(values, this.state.values)) return;
        this.state.values = values;
        this.changed('value');
    }

    applyValue() {
        if (!this.built) return;
        this.mode.applySelection(this.state.values);
        this.updateDisplay();
        this.updateControls();
        this.updateForm();
    }

    commitValues(values) {
        if (sameValues(values, this.state.values)) return;
        this.selectValues(values);
        this.emit('input');
        this.emit('change');
    }

    choose(choice) {
        const value = choice.value ?? '';
        if (this.multiple) return this.commitValues(toggled(this.state.values, value));
        this.commitValues([value]);
        this.hide();
        this.focusTrigger();
    }

    removeChoice(choice) {
        const value = choice.value ?? '';
        this.commitValues(this.state.values.filter(selected => selected !== value));
        this.focusTrigger();
    }

    clear() {
        this.selectValues([]);
        this.emit('ltc-clear');
        this.emit('input');
        this.emit('change');
        this.focusTrigger();
    }

    resetValues() {
        this.selectValues(this.state.defaultValues);
    }

    setFormDisabled(disabled) {
        this.state.formDisabled = disabled;
        this.updateDisabled();
        this.updateControls();
        this.updateDisplay();
    }

    focus(options) {
        this.trigger.focus(options);
    }

    blur() {
        this.trigger.blur();
    }

    checkValidity() {
        return this.state.form.internals.checkValidity();
    }

    reportValidity() {
        return this.state.form.internals.reportValidity();
    }

    setCustomValidity(message) {
        this.state.form.setCustomValidity(message);
    }

    updateLabel() {
        super.updateLabel();
        this.linkLabels();
    }

    linkLabels() {
        const { label, form } = this.state;
        const own = label.parentNode === this.host ? [label] : [];
        this.trigger.ariaLabelledByElements = [...own, ...form.labels];
    }

    updateForm() {
        this.state.form.update();
    }

    updateDisplay() {
        if (!this.built) return;
        const choices = this.mode.selectedChoices;
        const { display } = this.state;
        display.replaceChildren(...displayNodes(this, choices));
        display.toggleAttribute('data-placeholder', !choices.length);
    }

    updateControls() {
        const { trigger, clear } = this.state;
        trigger.tabIndex = this.inactive ? -1 : 0;
        trigger.ariaDisabled = String(this.inactive);
        clear.hidden = !this.clearable || this.inactive || !this.state.values.length;
    }

    updateMultiple() {
        if (!this.multiple) this.selectValues(this.state.values.slice(0, 1));
        this.mode?.updateMultiselectable?.();
        this.updateDisplay();
        this.updateForm();
    }

    applyOpen() {
        super.applyOpen();
        if (this.open) return this.mode.opened();
        this.mode.closed();
    }

    toggleFromPointer(event) {
        if (this.open) return this.hide();
        if (event.detail === 0) return this.mode.openFromKeyboard();
        this.show();
    }

    handleClick(event) {
        const { clear, label, trigger } = this.state;
        if (clear.contains(event.target)) return this.clear();
        if (event.target.closest(TAG_REMOVE_SELECTOR)) return;
        if (event.target === this.host) return this.focusTrigger();
        if (label.contains(event.target)) return this.focusTrigger();
        if (trigger.contains(event.target)) this.toggleFromPointer(event);
    }

    handleKeyDown(event) {
        if (event.target !== this.trigger || this.inactive) return;
        this.mode.handleTriggerKey(event);
    }

    handleChoice(event) {
        const choice = event.detail?.item;
        if (!this.mode?.isChoice(choice)) return;
        event.stopPropagation();
        this.choose(choice);
    }
}

