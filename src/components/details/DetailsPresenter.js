import ComponentPresenter from '../../core/ComponentPresenter.js';
import Chevron from '../../mixins/Chevron.js';
import { Disabled, Name, Open } from '../../mixins/properties.js';
import styles from './details.css';

export default class DetailsPresenter extends ComponentPresenter.with(
    Chevron,
    Disabled,
    Name,
    Open
).proxy('focus', 'blur', 'click') {
    static styles = styles;

    constructor(root) {
        super(root);
        this.control = root.ownerDocument.createElement('details');

        this.control.addEventListener('toggle', () => {
            if (this.root.hasAttribute('open') === this.open) return;
            this.changed('open');
        });

        this.watch('open', () => {
            this.root.toggleAttribute('open', this.open);
        });

        this.watch('disabled', () => {
            this.root.setAttribute('aria-disabled', String(this.disabled));
        });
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

    handleSummaryClick(event) {
        event.preventDefault();
        if (this.disabled) return;
        this.open = !this.open;
        this.summary.focus();
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.attachChevron();
        this.summary.addEventListener('click', event => this.handleSummaryClick(event));
        this.root.append(this.control);
    }
}
