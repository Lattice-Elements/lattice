import ComponentPresenter from '../../core/ComponentPresenter.js';
import BodyText from '../../mixins/BodyText.js';
import {
    Pill,
    ProgressColor,
    Pulse,
} from '../../mixins/properties.js';
import styles from './badge.css';

export default class BadgePresenter extends ComponentPresenter.with(
    BodyText,
    Pill,
    ProgressColor,
    Pulse,
) {
    static marker = 'ltc-badge';
    static styles = styles;
};
