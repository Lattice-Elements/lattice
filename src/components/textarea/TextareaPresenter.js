import ComponentPresenter from '../../core/ComponentPresenter.js';
import { uniqueId } from '../../core/shared.js';
import {
    Autocapitalize, Autocomplete, Autocorrect, Autofocus, ControlDisabled,
    Enterkeyhint, Inputmode, InputVariant, Label, LabelPosition, Maxlength, Minlength,
    Name, Placeholder, Readonly, Required, Resize, Rows, Size,
} from '../../mixins/properties.js';
import TextareaValue from './TextareaValue.js';
import styles from './textarea.css';

export default class TextareaPresenter extends ComponentPresenter.with(
    Autocapitalize,
    Autocomplete,
    Autocorrect,
    Autofocus,
    ControlDisabled,
    Enterkeyhint,
    Inputmode,
    InputVariant,
    Label,
    LabelPosition,
    Maxlength,
    Minlength,
    Name,
    Placeholder,
    Readonly,
    Required,
    Resize,
    Rows,
    Size,
    TextareaValue,
).proxy(
    'focus', 'blur',
    'select', 'setSelectionRange', 'setRangeText',
) {
    static styles = styles;

    constructor(host) {
        super(host);
        this.control = host.ownerDocument.createElement('textarea');
        this.control.rows = 4;
        this.createLabel();
        this.watch('label', () => this.updateLabel());
        this.watch('rows', () => this.updateRows());
    }

    get slots() {
        return {
            label: () => this.state.label,
            'help-text': null,
        };
    }

    get managedChildNodes() {
        return [this.state.label, this.control];
    }

    get helpText() {
        return this.host.querySelector(':scope > [data-slot="help-text"]');
    }

    createLabel() {
        const label = this.host.ownerDocument.createElement('label');
        label.setAttribute('data-slot', 'label');
        const labelText = this.host.ownerDocument.createTextNode('');
        label.append(labelText);
        Object.assign(this.state, { label, labelText });
    }

    build() {
        if (this.state.built) return;
        const idBase = `${this.host.id || 'ltc-textarea'}-control`;
        this.control.id = uniqueId(this.host.ownerDocument, idBase);
        this.state.label.htmlFor = this.control.id;
        super.build();
        this.state.label.after(this.control);
        this.updateLabel();
        this.describeWithHelpText();
    }

    updateLabel() {
        const { label, labelText } = this.state;
        labelText.data = this.label ?? '';
        label.hidden = !label.textContent.trim();
    }

    updateRows() {
        this.control.style.setProperty('--ltc-textarea-rows', this.rows);
    }

    describeWithHelpText() {
        const helpText = this.helpText;
        if (!helpText) return;
        helpText.id ||= uniqueId(this.host.ownerDocument, 'ltc-textarea-help-text');
        this.control.setAttribute('aria-describedby', helpText.id);
    }
};
