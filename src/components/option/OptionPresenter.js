import ComponentPresenter from '../../core/ComponentPresenter.js';
import {
    Disabled,
    MenuItemValue,
} from '../../mixins/properties.js';
import styles from './option.css';

export default class OptionPresenter extends ComponentPresenter.with(
    Disabled,
    MenuItemValue,
) {
    static styles = styles;

    constructor(host) {
        super(host);
        this.watch('disabled', () => {
            this.host.setAttribute('aria-disabled', String(this.disabled),);
        });
    }

    get slots() {
        return {
            prefix: null,
            body: () => this.createBodySlot('span'),
            suffix: null,
        };
    }
}
