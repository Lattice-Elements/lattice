import ComponentPresenter from '../../core/ComponentPresenter.js';
import BodyText from '../../mixins/BodyText.js';
import {
    Pill,
    ProgressColor,
} from '../../mixins/properties.js';
import styles from './badge.css';

export default class BadgePresenter extends ComponentPresenter.with(
    BodyText,
    Pill,
    ProgressColor,
) {
    static marker = 'ltc-badge';
    static styles = styles;

    get slots() {
        return {
            body: () => this.createBodySlot('span')
        };
    }
};
