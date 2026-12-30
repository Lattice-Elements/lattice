import ComponentPresenter from '../../core/ComponentPresenter.js';
import { transferValue } from '../../core/controlState.js';
import { uniqueId } from '../../core/shared.js';
import FieldLabel from '../../mixins/FieldLabel.js';
import FormControl from '../../mixins/FormControl.js';
import HelpText from '../../mixins/HelpText.js';
import {
    Autocapitalize, Autocomplete, Autocorrect, Autofocus, ControlDisabled, DefaultValue,
    Enterkeyhint, Inputmode, InputVariant, Label, LabelPosition, Maxlength, Minlength,
    Name, Placeholder, Readonly, Required, Resize, Rows, Size, Spellcheck,
} from '../../mixins/properties.js';
import TextareaValue from './TextareaValue.js';
import styles from './textarea.css';

export default class TextareaPresenter extends ComponentPresenter.with(
    Autocapitalize,
    Autocomplete,
    Autocorrect,
    Autofocus,
    ControlDisabled,
    DefaultValue,
    Enterkeyhint,
    FieldLabel,
    FormControl,
    HelpText,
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
    Spellcheck,
    TextareaValue,
).proxy(
    'focus', 'blur',
    'select', 'setSelectionRange', 'setRangeText',
) {
    static marker = 'ltc-textarea';
    static styles = styles;
    static controlSelector = 'textarea';

    constructor(host) {
        super(host);
        this.control = host.ownerDocument.createElement('textarea');
        this.control.rows = 4;
        this.watch('rows', () => this.updateRows());
    }

    transferControl(provisional, authored) {
        transferValue(provisional, authored);
    }

    get slots() {
        return {
            label: () => this.part('label'),
            'help-text': null,
        };
    }

    get managedChildNodes() {
        return [this.state.label, this.control];
    }

    adopt() {
        const control = this.host.querySelector(':scope > textarea');
        if (!control) return false;
        this.adoptControl(control);
        return true;
    }

    build() {
        if (this.state.built) return;
        super.build();
        const idBase = `${this.host.id || 'ltc-textarea'}-control`;
        this.control.id ||= uniqueId(this.host.ownerDocument, idBase);
        this.part('label').htmlFor = this.control.id;
        if (this.control.parentNode !== this.host)
            this.host.prepend(this.control);
        this.updateLabel();
    }

    updateRows() {
        this.control.style.setProperty('--ltc-textarea-rows', this.rows);
    }
};
