import { uniqueId } from '../../core/shared.js';
import LabelPart from '../../parts/LabelPart.js';

export default class GroupLabelPart extends LabelPart {
    static selector = ':scope > [data-slot="label"]';
    static tagName = 'div';

    static bind(presenter, label) {
        super.bind(presenter, label);
        label.id ||= uniqueId(presenter.host.ownerDocument, 'ltc-radio-group-label');
    }
}
