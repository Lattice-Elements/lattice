import ComponentPresenter from '../../core/ComponentPresenter.js';
import {
    Color,
    Pill,
} from '../../mixins/properties.js';

export default class BadgePresenter extends ComponentPresenter.with(
    Color,
    Pill,
) {
    get slots() {
        return {
            body: () => this.createBodySlot('span')
        };
    }
};
