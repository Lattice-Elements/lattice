import ComponentPresenter from '../../core/ComponentPresenter.js';
import { transferValue } from '../../core/controlState.js';
import { uniqueId } from '../../core/shared.js';
import FieldLabel from '../../mixins/FieldLabel.js';
import FormControl from '../../mixins/FormControl.js';
import FormValidity from '../../mixins/FormValidity.js';
import HelpText from '../../mixins/HelpText.js';
import {
    ControlDisabled, Label, LabelPosition, Name, RangeDefaultValue, RangeMax, RangeMin,
    RangeStep, RangeTooltip, Size, TooltipFormatter,
} from '../../mixins/properties.js';
import RangeValue, { DEFAULT_RANGE_VALUE } from './RangeValue.js';
import TooltipPart from './TooltipPart.js';
import styles from './range.css';

export default class RangePresenter extends ComponentPresenter.with(
    ControlDisabled,
    FieldLabel,
    FormControl,
    FormValidity,
    HelpText,
    Label,
    LabelPosition,
    Name,
    RangeDefaultValue,
    RangeMax,
    RangeMin,
    RangeStep,
    RangeTooltip,
    Size,
    TooltipFormatter,
    RangeValue,
).proxy('focus', 'blur') {
    static marker = 'ltc-range';
    static styles = styles;
    static parts = { ...super.parts, tooltip: TooltipPart };
    static controlSelector = 'input[type="range"]';

    static get methods() {
        return [...super.methods, 'stepUp', 'stepDown'];
    }

    constructor(host) {
        super(host);
        this.createControl();
        this.handleReset = () => queueMicrotask(() => this.changed('value'));
        this.watch(['value', 'min', 'max'], () => this.updateValue());
        this.watch('defaultValue', () => this.changed('value'));
        this.watch('form', () => this.connected());
        this.watch('tooltipFormatter', () => this.updateTooltip());
    }

    get slots() {
        return {
            label: () => this.part('label'),
            reference: null,
            'help-text': null,
        };
    }

    get managedChildNodes() {
        return [this.state.label, this.state.box, this.state.references];
    }

    attach(key, ...nodes) {
        this.attach[key].call(this, nodes);
    }

    static {
        Object.assign(this.prototype.attach, {
            label(nodes) { this.appendToHost(...nodes); },
            reference(nodes) { this.attachReferences(nodes); },
            'help-text'(nodes) { this.appendToHost(...nodes); },
        });
    }

    createControl() {
        const document = this.host.ownerDocument;
        this.control = document.createElement('input');
        this.control.type = 'range';
        this.control.setAttribute('value', DEFAULT_RANGE_VALUE);
        const box = document.createElement('div');
        box.className = 'ltc-range-box';
        box.append(this.control);
        this.state.box = box;
    }

    transferControl(provisional, authored) {
        transferValue(provisional, authored);
        provisional.replaceWith(authored);
    }

    bindControl() {
        this.control.addEventListener('input', () => this.updateValue());
        this.control.addEventListener('focus', () => this.createTooltip());
        this.control.addEventListener('pointerdown', () => this.createTooltip());
    }

    createTooltip() {
        if (this.tooltip === 'none') return;
        this.placePart('tooltip');
        this.updateTooltip();
    }

    attachReferences(nodes) {
        if (!nodes.length) return;
        const references = this.host.ownerDocument.createElement('div');
        references.className = 'ltc-range-references';
        references.append(...nodes);
        this.state.references = references;
        this.appendToHost(references);
    }

    adopt() {
        const box = this.host.querySelector(':scope > .ltc-range-box');
        const control = box?.querySelector(':scope > input[type="range"]');
        if (!box || !control) return false;
        this.adoptControl(control);
        this.state.box = box;
        const references = this.host.querySelector(':scope > .ltc-range-references');
        if (references) this.state.references = references;
        return true;
    }

    build() {
        if (this.state.built) return;
        super.build();
        const idBase = `${this.host.id || 'ltc-range'}-control`;
        this.control.id ||= uniqueId(this.host.ownerDocument, idBase);
        this.part('label').htmlFor = this.control.id;
        this.bindControl();
        if (this.state.box.parentNode !== this.host)
            this.host.prepend(this.state.box);
        this.updateLabel();
        this.updateValue();
    }

    connected() {
        const form = this.control.form;
        if (form === this.state.form) return;
        this.state.form?.removeEventListener('reset', this.handleReset);
        this.state.form = form;
        form?.addEventListener('reset', this.handleReset);
    }

    disconnected() {
        this.state.form?.removeEventListener('reset', this.handleReset);
        this.state.form = null;
    }

    stepUp(count = 1) {
        this.control.stepUp(count);
        this.changed('value');
    }

    stepDown(count = 1) {
        this.control.stepDown(count);
        this.changed('value');
    }

    get fraction() {
        const { min, max, value } = this;
        return max > min ? (value - min) / (max - min) : 0;
    }

    updateValue() {
        if (!this.state.built) return;
        this.state.box.style.setProperty('--ltc-range-fraction', this.fraction);
        this.updateTooltip();
    }

    updateTooltip() {
        const { tooltip } = this.state;
        if (!tooltip) return;
        tooltip.textContent = this.tooltipFormatter(this.value);
    }
};
