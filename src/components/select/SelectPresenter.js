import { resolveItems } from '../../core/provision.js';
import { uniqueId } from '../../core/shared.js';
import Clearable from '../../mixins/Clearable.js';
import FieldLabel from '../../mixins/FieldLabel.js';
import FormValidity from '../../mixins/FormValidity.js';
import HelpText from '../../mixins/HelpText.js';
import IconSlots from '../../mixins/IconSlots.js';
import Localized from '../../mixins/Localized.js';
import {
    InputVariant, Label, LabelPosition, MaxOptionsVisible, Multiple, Pill, ReflectedName,
    ReflectedRequired, RenderDisplay, SelectDisplay, SelectPlaceholder, Size, Tags,
} from '../../mixins/properties.js';
import PanelPresenter from '../dropdown/PanelPresenter.js';
import { displayNodes } from './selectDisplay.js';
import SelectForm from './SelectForm.js';
import { createTriggerParts } from './selectTrigger.js';
import { selectModeFor, selectModeForItems } from './selectModes.js';
import SelectValue from './SelectValue.js';
import styles from './select.css';

const TAG_REMOVE_SELECTOR = '.ltc-tag > [data-slot="remove"]';

export default class SelectPresenter extends PanelPresenter.with(
    Clearable,
    FieldLabel,
    FormValidity,
    HelpText,
    IconSlots,
    InputVariant,
    Label,
    LabelPosition,
    Localized,
    MaxOptionsVisible,
    Multiple,
    Pill,
    ReflectedName,
    ReflectedRequired,
    RenderDisplay,
    SelectDisplay,
    SelectPlaceholder,
    SelectValue,
    Size,
    Tags,
) {
    static marker = 'ltc-select';
    static styles = styles;

    static get methods() {
        return [...super.methods, 'focus', 'blur', 'provision'];
    }

    constructor(host) {
        super(host);
        Object.assign(this.state, { values: [], defaultValues: [], helpText: [] });
        this.state.form = new SelectForm(this, host.attachInternals());
        this.createTrigger();
        this.watch(
            [
                'placeholder', 'maxOptionsVisible', 'tags', 'display',
                'renderDisplay', 'size', 'disabled',
            ],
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

    get helpText() {
        return this.state.helpText[0] ?? null;
    }

    get helpTextTarget() {
        return this.trigger;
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

    get validityTarget() {
        return this.state.form;
    }

    get slots() {
        return {
            label: () => this.part('label'),
            prefix: null,
            suffix: null,
            'help-text': null,
            'clear-icon': null,
            'expand-icon': null,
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
            'clear-icon'(nodes) { this.attachIcon('clear-icon', nodes); },
            'expand-icon'(nodes) { this.attachIcon('expand-icon', nodes); },
            body(nodes) { this.mode.list.append(...nodes); },
        });
    }

    attach(key, ...nodes) {
        this.attach[key].call(this, nodes);
    }

    createTrigger() {
        const document = this.host.ownerDocument;
        this.part('label').id = uniqueId(document, 'ltc-select-label');
        Object.assign(this.state, createTriggerParts(document));
    }

    build() {
        if (this.state.built) return;
        const Mode = selectModeFor([...this.host.children]);
        this.state.mode = new Mode(this);
        this.state.popup.append(this.mode.list);
        super.build();
        this.placeSlottedIcon(this.state.clear, 'clear-icon');
        this.placeSlottedIcon(this.trigger, 'expand-icon');
        this.localize(this.state.clear, 'clearEntry');
        this.state.popup.before(this.trigger, ...this.state.helpText);
        this.updateLabel();
        this.mode.prepareTrigger();
        this.adoptInitialValues();
        this.applyValue();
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
        this.linkLabels();
    }

    applyValue() {
        if (!this.built) return;
        this.displayChoices(this.mode.applySelection(this.state.values));
        this.updateControls();
        this.updateForm();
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

    updateLabel() {
        super.updateLabel();
        this.linkLabels();
    }

    linkLabels() {
        const { label, form, display } = this.state;
        const own = label.parentNode === this.host ? [label] : [];
        const labels = [...own, ...form.labels];
        if (!labels.length) {
            this.trigger.ariaLabelledByElements = null;
            this.trigger.removeAttribute('aria-labelledby');
            return;
        }
        const isMenuButton = this.mode?.triggerRole === 'button';
        const elements = isMenuButton ? [...labels, display] : labels;
        this.trigger.ariaLabelledByElements = elements;
    }

    updateForm() {
        this.state.form.update();
    }

    updateDisplay() {
        if (!this.built) return;
        this.displayChoices(this.mode.selectedChoices);
    }

    displayChoices(choices) {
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

