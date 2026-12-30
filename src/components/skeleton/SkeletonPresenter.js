import ComponentPresenter from '../../core/ComponentPresenter.js';
import { Effect } from '../../mixins/properties.js';
import styles from './skeleton.css';

export default class SkeletonPresenter extends ComponentPresenter.with(
    Effect,
) {
    static marker = 'ltc-skeleton';
    static styles = styles;
}
