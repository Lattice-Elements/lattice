import ComponentPresenter from '../../core/ComponentPresenter.js';
import Caret from '../../mixins/Caret.js';
import Color from '../../mixins/Color.js';
import Disabled from '../../mixins/Disabled.js';
import Loading from '../../mixins/Loading.js';
import Spinner from '../../mixins/Spinner.js';
import Size from '../../mixins/Size.js';
import Type from '../../mixins/Type.js';
import Variant from '../../mixins/Variant.js';

export default class ButtonPresenter extends ComponentPresenter.with(
    Caret,
    Color,
    Disabled,
    Loading,
    Size,
    Spinner,
    Type,
    Variant,
) {
    constructor(root) {
        super(root, { type: 'button' });
        this.control = root.ownerDocument.createElement('button');
        this.watch(['loading', 'disabled'], () => {
            this.control.disabled = this.state.loading || this.state.disabled;
        });
    }

    focus(options) {
        this.control.focus(options);
    }

    blur() {
        this.control.blur();
    }

    click() {
        this.control.click();
    }

    get slots() {
        return {
            prefix: null,
            body: () => this.createBodySlot('span'),
            suffix: null
        };
    }

    attach(...nodes) {
        this.control.append(...nodes);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.root.append(this.control);
    }
};
