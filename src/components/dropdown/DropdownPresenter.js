import ComponentPresenter from '../../core/ComponentPresenter.js';
import {
    Disabled, Distance, Hoist, Open, Placement, Skidding, Sync
} from '../../mixins/properties.js';
import styles from './dropdown.css';

export default class DropdownPresenter extends ComponentPresenter.with(
    Disabled,
    Distance,
    Hoist,
    Open,
    Placement,
    Skidding,
    Sync,
) {
    static styles = styles;

    static get methods() {
        return ['show', 'hide', 'reposition'];
    }

    constructor(host) {
        super(host);
        this.control = host.ownerDocument.createElement('ltc-poppup');
    }

    show() {
        this.open = true;
    }

    hide() {
        this.open = false;
    }

    reposition() {
        // TOOD
    }

    build() {
        if (this.state.built) return;
        super.build();
        for (const node of this.childNodes)
            this.control.append(node);
        this.host.appepnd(this.control);
    }
}
