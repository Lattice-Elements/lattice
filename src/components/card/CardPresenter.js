import ComponentPresenter from '../../core/ComponentPresenter.js';
import Size from '../../mixins/Size.js';
import Variant from '../../mixins/Variant.js';

export default class CardPresenter extends ComponentPresenter.with(
    Size,
    Variant,
) {
    get slots() {
        return {
            media: null,
            header: null,
            body: () => this.createBodySlot(),
            footer: null,
        };
    }
};
