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
 * @accessibility Built on native `<dialog>` via `showModal()`, making background content
 * inert and restoring focus to the opener on close. Links the dialog to its header title
 * with `aria-labelledby` (or `aria-label` when `no-header` is set), includes a localized
 * close button, and closes on `Escape`. Always provide a `label` attribute or `label`
 * slot.
 *
 * @default-slot body - The dialog's main content.
 * @slot label - The dialog's label. Use the label attribute for plain text.
 * @slot header-actions - Actions shown in the header before the close button, usually
 * icon buttons.
 * @slot footer - The dialog's footer, usually buttons for its actions.
 *
 * @prop {boolean} [open=false] - Whether the dialog is open.
 * @prop {string|null} label - The dialog's label. Give every dialog a label, even with
 * noHeader, so assistive technology can name it.
 * @prop {boolean} [noHeader=false] - Hides the header, including the close button.
 * Provide another way to close the dialog.
 * @prop {boolean} [lightDismiss=false] - Closes the dialog when the user clicks outside
 * it.
 *
 * @method show(): Promise<void> - Opens the dialog. Returns a promise that resolves
 * after it opens.
 * @method hide(): Promise<void> - Closes the dialog. Returns a promise that resolves
 * after it closes.
 * @event ltc-show - Emitted when the dialog opens.
 * @event ltc-after-show - Emitted after the dialog opens and its transitions finish.
 * @event ltc-hide - Emitted when the dialog closes.
 * @event ltc-after-hide - Emitted after the dialog closes and its transitions finish.
 * @event {{ source: 'close-button' | 'keyboard' | 'overlay' }} ltc-request-close -
 * Emitted when the user tries to close the dialog with the close button, Escape, or,
 * with `light-dismiss`, a click outside it. Call `preventDefault()` to keep it open.
 */
class LatticeDialog extends LatticeComponent.present(DialogPresenter) {
    static defaultTagName = 'ltc-dialog';
    static dependencies = [LatticeButton, LatticeIcon];
}

export default LatticeDialog;
