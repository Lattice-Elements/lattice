import { Current, Selected } from '../../mixins/properties.js';
import ItemPresenter from '../menu-item/ItemPresenter.js';
import styles from './option.css';

export default class OptionPresenter extends ItemPresenter.with(Current, Selected) {
    static marker = 'ltc-option';
    static styles = [ItemPresenter.styles, styles];

    constructor(host) {
        super(host);
        this.watch('selected', () => this.updateAriaSelected());
    }

    get role() {
        return 'option';
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.updateAriaSelected();
    }

    updateAriaSelected() {
        this.host.setAttribute('aria-selected', String(this.selected));
    }
}
