import ComponentPresenter from '../../core/ComponentPresenter.js';
import BodyText from '../../mixins/BodyText.js';
import {
    Color,
    Pill,
} from '../../mixins/properties.js';
import styles from './badge.css';

export default class BadgePresenter extends ComponentPresenter.with(
    BodyText,
    Color,
    Pill,
) {
    static styles = styles;

    get slots() {
        return {
            body: () => this.createBodySlot('span')
        };
    }
};
