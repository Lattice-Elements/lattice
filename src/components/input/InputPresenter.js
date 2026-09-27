import ComponentPresenter from '../../core/ComponentPresenter.js';
import Clearable from '../../mixins/Clearable.js';
import {
    Autocapitalize, Autocomplete, Autocorrect, Autofocus, ControlDisabled,
    Enterkeyhint, Inputmode, Max, Maxlength, Min, Minlength, Name,
    Pattern, Placeholder, Readonly, Required, Size, Step, Type,
    Value, InputVariant,
} from '../../mixins/properties.js';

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
    Value,
).proxy(
    'focus', 'blur', 'select'
) {
    constructor(root) {
        super(root);
        this.control = root.ownerDocument.createElement('input');
        this.box = this.root.ownerDocument.createElement('div');
        this.box.className = 'ltc-input-box';
    }

    attributeChanged(prop, value) {
        if (prop !== 'type' && prop !== 'value')
            return super.attributeChanged(prop, value);

        const oldValue = this[prop];
        if (value == null) this.control.removeAttribute(prop);
        else this.control.setAttribute(prop, value);
        if (oldValue !== this[prop]) this.changed(prop);
    }

    get slots() {
        return {
            body: () => this.createBodySlot('label'),
            prefix: null,
            suffix: null,
            'help-text': null,
        };
    }

    attach(key, ...nodes) {
        if (!Object.hasOwn(this.attach, key))
            throw new Error(`No attach method found for ${key}.`);
        this.attach[key].call(this, nodes);
    }

    static {
        Object.assign(this.prototype.attach, {
            body: function (nodes) { this.root.prepend(...nodes); },
            prefix: function (nodes) { this.body.prepend(...nodes); },
            suffix: function (nodes) { this.body.append(...nodes); },
            'help-text': function (nodes) { this.root.append(...nodes); },
        });
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.box.append(this.control);
        this.body.append(this.box);
    }
};
