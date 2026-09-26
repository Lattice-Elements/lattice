import ComponentPresenter from '../../core/ComponentPresenter.js';
import Clearable from '../../mixins/Clearable.js';
import Disabled from '../../mixins/Disabled.js';
import Size from '../../mixins/Size.js';
import Type from '../../mixins/Type.js';
import Variant from '../../mixins/Variant.js';
import Value from '../../mixins/Value.js';
import ControlAttribute from '../../mixins/ControlAttribute.js';
import ControlBooleanAttribute from '../../mixins/ControlBooleanAttribute.js';

export default class InputPresenter extends ComponentPresenter.with(
    Clearable,
    Disabled,
    ControlAttribute('name'),
    ControlAttribute('placeholder'),
    ControlBooleanAttribute('readonly'),
    ControlBooleanAttribute('required'),
    ControlAttribute('pattern'),
    ControlAttribute('minlength'),
    ControlAttribute('maxlength'),
    ControlAttribute('min'),
    ControlAttribute('max'),
    ControlAttribute('step'),
    ControlAttribute('autocomplete'),
    ControlAttribute('autocapitalize'),
    ControlAttribute('autocorrect'),
    ControlBooleanAttribute('autofocus'),
    ControlAttribute('enterkeyhint'),
    ControlAttribute('inputmode'),
    Size,
    Type,
    Value,
    Variant,
).proxy(
    'focus', 'blur', 'select'
) {
    constructor(root) {
        super(root, { type: 'text', variant: 'standard' });
        this.control = root.ownerDocument.createElement('input');
        this.box = this.root.ownerDocument.createElement('div');
        this.box.className = 'ltc-input-box';

        this.watch('disabled', () => {
            this.control.disabled = this.state.disabled;
        });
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
