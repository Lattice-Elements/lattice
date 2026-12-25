import ComponentPresenter from '../../core/ComponentPresenter.js';
import { uniqueId } from '../../core/shared.js';
import {
    ControlDisabled, Label, LabelPosition, Name, RangeMax, RangeMin, RangeStep,
    RangeTooltip, Size, TooltipFormatter,
} from '../../mixins/properties.js';
import RangeValue, { DEFAULT_RANGE_VALUE } from './RangeValue.js';
import styles from './range.css';

export default class RangePresenter extends ComponentPresenter.with(
    ControlDisabled,
    Label,
    LabelPosition,
    Name,
    RangeMax,
    RangeMin,
    RangeStep,
    RangeTooltip,
    Size,
    TooltipFormatter,
    RangeValue,
).proxy('focus', 'blur') {
    static styles = styles;

    static get methods() {
        return [...super.methods, 'stepUp', 'stepDown'];
    }

    constructor(host) {
        super(host);
        this.createControl();
        this.createLabel();
        this.handleReset = () => queueMicrotask(() => this.changed('value'));
        this.watch('label', () => this.updateLabel());
        this.watch(['value', 'min', 'max'], () => this.updateValue());
        this.watch('tooltipFormatter', () => this.updateTooltip());
    }

    get slots() {
        return {
            label: () => this.state.label,
            reference: null,
            'help-text': null,
        };
    }

    get managedChildNodes() {
        return [this.state.label, this.state.box, this.state.references];
    }

    get helpText() {
        return this.host.querySelector(':scope > [data-slot="help-text"]');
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
        this.control.addEventListener('input', () => this.updateValue());
        this.control.addEventListener('focus', () => this.createTooltip());
        this.control.addEventListener('pointerdown', () => this.createTooltip());
        const box = document.createElement('div');
        box.className = 'ltc-range-box';
        box.append(this.control);
        this.state.box = box;
    }

    createLabel() {
        const label = this.host.ownerDocument.createElement('label');
        label.setAttribute('data-slot', 'label');
        const labelText = this.host.ownerDocument.createTextNode('');
        label.append(labelText);
        Object.assign(this.state, { label, labelText });
    }

    createTooltip() {
        if (this.state.tooltip || this.tooltip === 'none') return;
        const tooltip = this.host.ownerDocument.createElement('output');
        tooltip.ariaHidden = 'true';
        this.state.tooltip = tooltip;
        this.state.box.append(tooltip);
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

    build() {
        if (this.state.built) return;
        const idBase = `${this.host.id || 'ltc-range'}-control`;
        this.control.id = uniqueId(this.host.ownerDocument, idBase);
        this.state.label.htmlFor = this.control.id;
        super.build();
        this.state.label.after(this.state.box);
        this.updateLabel();
        this.describeWithHelpText();
        this.updateValue();
    }

    connected() {
        const form = this.host.closest('form');
        if (form === this.state.form) return;
        this.state.form?.removeEventListener('reset', this.handleReset);
        this.state.form = form;
        form?.addEventListener('reset', this.handleReset);
    }

    disconnected() {
        this.state.form?.removeEventListener('reset', this.handleReset);
        this.state.form = null;
    }

    stepUp() {
        this.control.stepUp();
        this.changed('value');
    }

    stepDown() {
        this.control.stepDown();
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

    updateLabel() {
        const { label, labelText } = this.state;
        labelText.data = this.label ?? '';
        label.hidden = !label.textContent.trim();
    }

    describeWithHelpText() {
        const helpText = this.helpText;
        if (!helpText) return;
        helpText.id ||= uniqueId(this.host.ownerDocument, 'ltc-range-help-text');
        this.control.setAttribute('aria-describedby', helpText.id);
    }
};
