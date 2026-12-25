import DialogPresenter from './DialogPresenter.js';
import LatticeButton from '../button/LatticeButton.js';
import LatticeIcon from '../icon/LatticeIcon.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Dialog
 * @tag ltc-dialog
 * @description Dialogs appear above the page and require the user's immediate attention.
 * The dialog is a native modal dialog, so the rest of the page is inert while it is open
 * and focus returns to the previously focused element when it closes. Opening emits
 * ltc-show and ltc-after-show; closing emits ltc-hide and ltc-after-hide. The close
 * button, Escape, and clicks outside a light-dismiss dialog first emit a cancelable
 * ltc-request-close whose detail.source is close-button, keyboard, or overlay. Any
 * element with data-dialog="close" inside the dialog closes it when clicked.
 *
 * @default-slot body - The dialog's main content.
 * @slot label - The dialog's label. Use the label attribute for plain text.
 * @slot header-actions - Actions shown in the header before the close button, usually
 * icon buttons.
 * @slot footer - The dialog's footer, usually buttons for its actions.
 *
 * @prop {boolean} [open=false] - Whether the dialog is open.
 * @prop {string} label - The dialog's label. Give every dialog a label, even with
 * noHeader, so assistive technology can name it.
 * @prop {boolean} [noHeader=false] - Hides the header, including the close button.
 * Provide another way to close the dialog.
 * @prop {boolean} [lightDismiss=false] - Closes the dialog when the user clicks outside
 * it.
 *
 * @method show() - Opens the dialog. Returns a promise that resolves after it opens.
 * @method hide() - Closes the dialog. Returns a promise that resolves after it closes.
 */
class LatticeDialog extends LatticeComponent.present(DialogPresenter) {
    static defaultTagName = 'ltc-dialog';
    static dependencies = [LatticeButton, LatticeIcon];
}

export default LatticeDialog;
