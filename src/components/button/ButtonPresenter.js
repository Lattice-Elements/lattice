import ComponentPresenter from '../../core/ComponentPresenter.js';
import BodyText from '../../mixins/BodyText.js';
import Caret from '../../mixins/Caret.js';
import ControlValue from '../../mixins/ControlValue.js';
import FormControl from '../../mixins/FormControl.js';
import Loading from '../../mixins/Loading.js';
import Spinner from '../../mixins/Spinner.js';
import {
    AriaControls,
    AriaDescribedBy,
    AriaExpanded,
    AriaHasPopup,
    AriaLabel,
    Autofocus,
    Color,
    Disabled,
    ButtonType,
    FormAction,
    FormEnctype,
    FormMethod,
    FormNoValidate,
    FormTarget,
    Name,
    Pill,
    Size,
    Variant,
} from '../../mixins/properties.js';
import surfaceStyles from './buttonSurface.css';
import styles from './button.css';

const BUTTON_SLOTS = {
    prefix: null,
    body() { return this.createBodySlot('span'); },
    suffix: null
};

export default class ButtonPresenter extends ComponentPresenter.with(
    AriaControls,
    AriaDescribedBy,
    AriaExpanded,
    AriaHasPopup,
    AriaLabel,
    Autofocus,
    BodyText,
    Caret,
    Color,
    Disabled,
    FormAction,
    FormControl,
    FormEnctype,
    FormMethod,
    FormNoValidate,
    FormTarget,
    Loading,
    Name,
    Pill,
    Size,
    Spinner,
    ButtonType,
    Variant,
    ControlValue,
).proxy('focus', 'blur', 'click') {
    static marker = 'ltc-button';
    static styles = [surfaceStyles, styles];

    constructor(host) {
        super(host);
        this.control = host.ownerDocument.createElement('button');
        this.control.type = 'button';
        this.watch(['loading', 'disabled'], () => {
            this.control.disabled = this.loading || this.disabled;
        });
    }

    get slots() {
        return BUTTON_SLOTS;
    }

    attach(key, ...nodes) {
        for (const node of nodes) this.control.appendChild(node);
    }

    attachSpinner() {
        this.state.spinner ||= this.createSpinner();
        this.control.prepend(this.state.spinner);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.appendChild(this.control);
    }
};
