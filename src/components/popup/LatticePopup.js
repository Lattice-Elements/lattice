import LatticeComponent from '../../core/LatticeComponent.js';
import PopupPresenter from './PopupPresenter.js';

/*
 * @name Popup
 * @tag ltc-popup
 * @description Popups anchor additional content to another element.
 *
 * @default-slot body - The popup content.
 * @slot trigger - The element that anchors the popup.
 */
export default class LatticePopup extends LatticeComponent.present(PopupPresenter) {
    static defaultTagName = 'ltc-popup';
}
