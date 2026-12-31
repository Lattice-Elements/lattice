import ComponentPresenter from '../../core/ComponentPresenter.js';
import { transferValue } from '../../core/controlState.js';
import { uniqueId } from '../../core/shared.js';
import Clearable from '../../mixins/Clearable.js';
import FieldLabel from '../../mixins/FieldLabel.js';
import FormControl from '../../mixins/FormControl.js';
import FormValidity from '../../mixins/FormValidity.js';
import HelpText from '../../mixins/HelpText.js';
import IconSlots from '../../mixins/IconSlots.js';
import Localized from '../../mixins/Localized.js';
import Type from '../../mixins/Type.js';
import ControlValue from '../../mixins/ControlValue.js';
import {
    Autocomplete, Autofocus, ControlDisabled, DefaultValue, Label, LabelPosition, Max,
    Maxlength, Min, Minlength, Name, NoSpinButtons, PasswordToggle, PasswordVisible,
    Pattern, Pill, Placeholder, Readonly, Required, Size, Step, InputVariant, ValueAsDate,
    ValueAsNumber,
} from '../../mixins/properties.js';
import { focusControlFromBox } from './boxFocus.js';
import ClearButtonPart from './ClearButtonPart.js';
import PasswordReveal from './PasswordReveal.js';
import passwordStyles from './passwordToggle.css';
import styles from './input.css';

export default class InputPresenter extends ComponentPresenter.with(
    Autocomplete,
    Autofocus,
    Clearable,
    ControlDisabled,
    DefaultValue,
    FieldLabel,
    FormControl,
    FormValidity,
    HelpText,
    IconSlots,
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
    PasswordReveal,
    PasswordToggle,
    PasswordVisible,
    Pattern,
    Pill,
    Placeholder,
    Readonly,
    Required,
    Size,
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
    static styles = [styles, passwordStyles];
    static parts = { ...super.parts, clear: ClearButtonPart };
    static controlSelector = 'input';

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

    transferControl(provisional, authored) {
        transferValue(provisional, authored);
    }

    bindBox() {
        this.box.addEventListener('mousedown', focusControlFromBox);
    }

    get slots() {
        return {
            label: () => this.part('label'),
            prefix: null,
            suffix: null,
            'help-text': null,
            'clear-icon': null,
            'show-password-icon': null,
            'hide-password-icon': null,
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
            'show-password-icon'(nodes) { this.attachIcon('show-password-icon', nodes); },
            'hide-password-icon'(nodes) { this.attachIcon('hide-password-icon', nodes); },
        });
    }

    adopt() {
        const box = this.host.querySelector(':scope > .ltc-input-box');
        const control = box?.querySelector(':scope > input');
        if (!box || !control) return false;
        this.adoptControl(control);
        this.box = box;
        return true;
    }

    build() {
        if (this.state.built) return;
        const adopted = this.shouldAdopt() && this.adoptRendered();
        if (!adopted) {
            this.box.append(this.control);
            this.host.append(this.box);
        }
        const idBase = `${this.host.id || 'ltc-input'}-control`;
        this.control.id ||= uniqueId(this.host.ownerDocument, idBase);
        this.part('label').htmlFor = this.control.id;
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
        this.trackRevealedPasswordForm(this.revealedPasswordForm);
        const form = this.control.form;
        if (form === (this.state.form ?? null)) return;
        this.state.form?.removeEventListener('reset', this.handleReset);
        this.state.form = form;
        form?.addEventListener('reset', this.handleReset);
    }

    disconnected() {
        this.trackRevealedPasswordForm(null);
        this.state.form?.removeEventListener('reset', this.handleReset);
        if (this.state.form) this.state.form = null;
    }

    updateClearButton() {
        if (!this.state.built) return;
        if (this.clearable) this.placePart('clear');
        this.syncClearButton();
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
