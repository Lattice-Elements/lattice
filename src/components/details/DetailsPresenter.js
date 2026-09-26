import ComponentPresenter from '../../core/ComponentPresenter.js';
import Chevron from '../../mixins/Chevron.js';
import Disabled from '../../mixins/Disabled.js';
import Open from '../../mixins/Open.js';
import Name from '../../mixins/Name.js';

export default class DetailsPresenter extends ComponentPresenter.with(
    Chevron,
    Disabled,
    Name,
    Open
) {
    constructor(root) {
        super(root);
        this.control = root.ownerDocument.createElement('details');
        this.watch('disabled', () => {
            this.root.toggleAttribute('disabled', this.state.disabled);
            this.root.setAttribute('aria-disabled', String(this.state.disabled));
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

    attachChevron() {
        this.state.chevron ||= this.createChevron();
        this.summary.append(this.state.chevron);
    }

    get slots() {
        return {
            body: () => this.createBodySlot(),
            summary: () => {
                this.summary ||= this.root.ownerDocument.createElement('summary');
                return this.summary;
            }
        };
    }

    attach(key, ...nodes) {
        if (!nodes.length) return;
        this.control.append(...nodes);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.attachChevron();
        this.root.append(this.control);
    }
}
