import ComponentPresenter from '../../core/ComponentPresenter.js';
import { uniqueId } from '../../core/shared.js';
import Clearable from '../../mixins/Clearable.js';
import Type from '../../mixins/Type.js';
import ControlValue from '../../mixins/ControlValue.js';
import {
    Autocapitalize, Autocomplete, Autocorrect, Autofocus, ControlDisabled,
    Enterkeyhint, Inputmode, LabelPosition, Max, Maxlength, Min, Minlength, Name,
    Pattern, Placeholder, Readonly, Required, Size, Step, InputVariant,
} from '../../mixins/properties.js';
import styles from './input.css';

export default class InputPresenter extends ComponentPresenter.with(
    Autocapitalize,
    Autocomplete,
    Autocorrect,
    Autofocus,
    Clearable,
    ControlDisabled,
    Enterkeyhint,
    Inputmode,
    InputVariant,
    LabelPosition,
    Max,
    Maxlength,
    Min,
    Minlength,
    Name,
    Pattern,
    Placeholder,
    Readonly,
    Required,
    Size,
    Step,
    Type,
    ControlValue,
).proxy(
    'focus', 'blur',
    'select', 'setSelectionRange', 'setRangeText',
    'stepUp', 'stepDown',
    'showPicker',
) {
    static styles = styles;

    constructor(host) {
        super(host);
        this.control = host.ownerDocument.createElement('input');
        this.control.setAttribute('type', 'text');
        this.box = this.host.ownerDocument.createElement('div');
        this.box.className = 'ltc-input-box';
    }

    get slots() {
        return {
            label: () => {
                this.label ||= this.host.ownerDocument.createElement('label');
                this.label.setAttribute('data-slot', 'label');
                this.label.htmlFor = this.control.id;
                return this.label;
            },
            prefix: null,
            suffix: null,
            'help-text': null,
        };
    }

    get managedChildNodes() {
        return [this.label, this.box];
    }

    getSlotKey(node) {
        const key = super.getSlotKey(node);
        return key === 'body' ? 'label' : key;
    }

    attach(key, ...nodes) {
        if (!Object.hasOwn(this.attach, key))
            throw new Error(`No attach method found for ${key}.`);
        this.attach[key].call(this, nodes);
    }

    static {
        Object.assign(this.prototype.attach, {
            label: function (nodes) { this.host.prepend(...nodes); },
            prefix: function (nodes) { this.box.prepend(...nodes); },
            suffix: function (nodes) { this.box.append(...nodes); },
            'help-text': function (nodes) { this.host.append(...nodes); },
        });
    }

    build() {
        if (this.state.built) return;
        const idBase = `${this.host.id || 'ltc-input'}-control`;
        this.control.id = uniqueId(this.host.ownerDocument, idBase);

        this.box.append(this.control);
        this.host.append(this.box);
        super.build();
    }
};
