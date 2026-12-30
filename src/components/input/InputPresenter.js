import ComponentPresenter from '../../core/ComponentPresenter.js';
import { uniqueId } from '../../core/shared.js';
import Clearable from '../../mixins/Clearable.js';
import FieldLabel from '../../mixins/FieldLabel.js';
import FormControl from '../../mixins/FormControl.js';
import HelpText from '../../mixins/HelpText.js';
import IconSlots from '../../mixins/IconSlots.js';
import Localized from '../../mixins/Localized.js';
import Type from '../../mixins/Type.js';
import ControlValue from '../../mixins/ControlValue.js';
import {
    Autocapitalize, Autocomplete, Autocorrect, Autofocus, ControlDisabled, DefaultValue,
    Enterkeyhint, Inputmode, Label, LabelPosition, Max, Maxlength, Min, Minlength, Name,
    NoSpinButtons, Pattern, Pill, Placeholder, Readonly, Required, Size, Spellcheck, Step,
    InputVariant, ValueAsDate, ValueAsNumber,
} from '../../mixins/properties.js';
import { focusControlFromBox } from './boxFocus.js';
import styles from './input.css';

export default class InputPresenter extends ComponentPresenter.with(
    Autocapitalize,
    Autocomplete,
    Autocorrect,
    Autofocus,
    Clearable,
    ControlDisabled,
    DefaultValue,
    Enterkeyhint,
    FieldLabel,
    FormControl,
    HelpText,
    IconSlots,
    Inputmode,
    InputVariant,
    Label,
    LabelPosition,
    Localized,
    Max,
    Maxlength,
    Min,
    Minlength,
    Name,
    NoSpinButtons,
    Pattern,
    Pill,
    Placeholder,
    Readonly,
    Required,
    Size,
    Spellcheck,
    Step,
    Type,
    ControlValue,
    ValueAsDate,
    ValueAsNumber,
).proxy(
    'focus', 'blur',
    'select', 'setSelectionRange', 'setRangeText',
    'stepUp', 'stepDown',
    'showPicker',
) {
    static marker = 'ltc-input';
    static styles = styles;

    constructor(host) {
        super(host);
        this.control = host.ownerDocument.createElement('input');
        this.control.setAttribute('type', 'text');
        this.box = this.host.ownerDocument.createElement('div');
        this.box.className = 'ltc-input-box';
        this.handleReset = () => queueMicrotask(() => this.syncClearButton());
        this.watch('clearable', () => this.updateClearButton());
        this.watch(
            ['defaultValue', 'valueAsDate', 'valueAsNumber'],
            () => this.changed('value')
        );
        this.watch('form', () => this.connected());
    }

    bindBox() {
        this.box.addEventListener('mousedown', focusControlFromBox);
    }

    get slots() {
        return {
            label: () => this.state.label,
            prefix: null,
            suffix: null,
            'help-text': null,
            'clear-icon': null,
        };
    }

    get managedChildNodes() {
        return [this.state.label, this.box];
    }

    attach(key, ...nodes) {
        if (!Object.hasOwn(this.attach, key))
            throw new Error(`No attach method found for ${key}.`);
        this.attach[key].call(this, nodes);
    }

    static {
        Object.assign(this.prototype.attach, {
            label(nodes) { this.host.prepend(...nodes); },
            prefix(nodes) { this.box.prepend(...nodes); },
            suffix(nodes) { this.box.append(...nodes); },
            'help-text'(nodes) { this.host.append(...nodes); },
            'clear-icon'(nodes) { this.attachIcon('clear-icon', nodes); },
        });
    }

    adopt() {
        const box = this.host.querySelector(':scope > .ltc-input-box');
        const control = box?.querySelector(':scope > input');
        if (!box || !control) return false;
        this.adoptControl(control);
        this.box = box;
        this.adoptLabel();
        return true;
    }

    build() {
        if (this.state.built) return;
        const adopted = this.shouldAdopt() && this.adopt();
        if (!adopted) {
            this.box.append(this.control);
            this.host.append(this.box);
        }
        const idBase = `${this.host.id || 'ltc-input'}-control`;
        this.control.id ||= uniqueId(this.host.ownerDocument, idBase);
        this.state.label.htmlFor = this.control.id;
        this.bindBox();
        if (adopted) {
            this.state.built = true;
            this.afterBuild();
        }
        if (!adopted) super.build();
        this.updateLabel();
        this.updateClearButton();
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

    updateClearButton() {
        if (!this.state.built) return;
        if (this.clearable) {
            this.state.clear ??= (this.shouldAdopt() && this.adoptClearButton())
                || this.createClearButton();
        }
        this.syncClearButton();
    }

    bindClearButton(clear) {
        clear.addEventListener('click', () => this.clearValue());
        this.control.addEventListener('input', () => this.syncClearButton());
        this.watch(['value', 'disabled', 'readonly'], () => this.syncClearButton());
        return clear;
    }

    adoptClearButton() {
        const existing = this.box.querySelector(':scope > .ltc-input-clear');
        if (!existing) return null;
        this.localize(existing, 'clearEntry');
        return this.bindClearButton(existing);
    }

    createClearButton() {
        const clear = this.host.ownerDocument.createElement('button');
        clear.type = 'button';
        clear.className = 'ltc-input-clear';
        clear.tabIndex = -1;
        this.localize(clear, 'clearEntry');
        clear.append(...this.slottedIcon('clear-icon'));
        this.control.after(clear);
        return this.bindClearButton(clear);
    }

    syncClearButton() {
        const { clear } = this.state;
        if (!clear) return;
        clear.hidden = !this.clearable || this.disabled || this.readonly || !this.value;
    }

    clearValue() {
        this.value = '';
        this.emit('ltc-clear');
        this.control.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        this.control.dispatchEvent(new Event('change', { bubbles: true }));
        this.control.focus();
    }
};
