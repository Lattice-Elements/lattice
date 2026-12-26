import ComponentPresenter from '../../core/ComponentPresenter.js';
import { Size, Variant } from '../../mixins/properties.js';
import styles from './card.css';

export default class CardPresenter extends ComponentPresenter.with(
    Size,
    Variant,
) {
    static marker = 'ltc-card';
    static styles = styles;

    get slots() {
        return {
            media: null,
            header: null,
            body: () => this.createBodySlot(),
            footer: null,
        };
    }
};
