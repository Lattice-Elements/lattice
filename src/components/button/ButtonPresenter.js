import ComponentPresenter from '../../core/ComponentPresenter.js';
import Caret from '../../mixins/Caret.js';
import Loading from '../../mixins/Loading.js';
import Spinner from '../../mixins/Spinner.js';
import {
    AriaDescribedBy,
    AriaExpanded,
    AriaHasPopup,
    AriaLabel,
    Color,
    Disabled,
    ButtonType,
    Size,
    Variant,
} from '../../mixins/properties.js';
import surfaceStyles from './buttonSurface.css';
import styles from './button.css';

export default class ButtonPresenter extends ComponentPresenter.with(
    AriaDescribedBy,
    AriaExpanded,
    AriaHasPopup,
    AriaLabel,
    Caret,
    Color,
    Disabled,
    Loading,
    Size,
    Spinner,
    ButtonType,
    Variant,
).proxy(
    'focus', 'blur', 'click'
) {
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
        return {
            prefix: null,
            body: () => this.createBodySlot('span'),
            suffix: null
        };
    }

    attach(key, ...nodes) {
        this.control.append(...nodes);
    }

    attachSpinner() {
        this.state.spinner ||= this.createSpinner();
        this.control.prepend(this.state.spinner);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.append(this.control);
    }
};
