import ComponentPresenter from '../../core/ComponentPresenter.js';
import BodyText from '../../mixins/BodyText.js';
import Localized from '../../mixins/Localized.js';
import Removable from '../../mixins/Removable.js';
import {
    Pill,
    Size,
    TagColor,
    TagVariant,
} from '../../mixins/properties.js';
import styles from './tag.css';

export default class TagPresenter extends ComponentPresenter.with(
    BodyText,
    Localized,
    Pill,
    Removable,
    Size,
    TagColor,
    TagVariant,
) {
    static marker = 'ltc-tag';
    static styles = styles;

    get slots() {
        return {
            prefix: null,
            body: () => this.createBodySlot('span'),
            suffix: null,
        };
    }

    get managedChildNodes() {
        return [this.body, this.state.removeButton];
    }
}
