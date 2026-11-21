import ComponentPresenter from '../../core/ComponentPresenter.js';
import styles from './popup.css';
import { computePosition } from '@floating-ui/dom';
import {
    Active, ArrowPlacement, Distance, Placement, Skidding
} from '../../mixins/properties.js';
import Arrow from '../../mixins/Arrow.js';

/*
 * @name Popup
 * @tag ltc-popup
 * @description Popup is a utility that lets you declaratively anchor “popup” containers
 * to another element.
 *
 * @default-slot body - The popup’s content.
 * @slot trigger - The element the popup will be anchored to. If the anchor lives outside
 * the popup, you can use the anchor attribute or property instead.
 *
 * @method reposition() - Forces the popup to recalculate and reposition itself.
 */
export default class PopupPresenter extends ComponentPresenter.with(
    Active,
    Arrow,
    ArrowPlacement,
    Distance,
    Placement,
    Skidding
) {
    static styles = styles;

    get slots() {
        return {
            trigger: null,
            body: () => this.createBodySlot('div')
        };
    }
}
