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
    Href,
    Name,
    Pill,
    Size,
    Variant,
} from '../../mixins/properties.js';
import { buttonControlFor } from './buttonControls.js';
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
    Href,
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
        this.state.button = this.control;
        this.watch(['loading', 'disabled', 'href'], () => this.updateControl());
    }

    get inactive() {
        return this.loading || this.disabled;
    }

    get validityTarget() {
        return this.state.button;
    }

    get slots() {
        return BUTTON_SLOTS;
    }

    attach(key, ...nodes) {
        for (const node of nodes) this.control.appendChild(node);
    }

    attachSpinner() {
        this.state.spinner ||= (this.shouldAdopt() && this.adoptSpinner(this.control))
            || this.createSpinner();
        if (this.state.spinner.parentNode !== this.control)
            this.control.prepend(this.state.spinner);
    }

    get managedChildNodes() {
        return [...super.managedChildNodes, this.control];
    }

    get slotChildNodes() {
        const { authoredNodes } = this.state.controlStrategy;
        const hostNodes = super.slotChildNodes;
        return authoredNodes.length ? [...authoredNodes, ...hostNodes] : hostNodes;
    }

    adopt() {
        if (!this.state.controlStrategy.authored) return false;
        this.adoptBodySlot(this.control);
        this.adoptSpinner(this.control);
        return true;
    }

    selectControlStrategy() {
        this.state.controlStrategy = buttonControlFor(this);
        this.state.controlStrategy.adopt();
    }

    updateControl() {
        if (!this.state.built) return;
        this.state.controlStrategy.update();
    }

    build() {
        if (this.state.built) return;
        this.selectControlStrategy();
        super.build();
        this.updateControl();
        if (this.control.parentNode !== this.host) this.host.appendChild(this.control);
    }
};
