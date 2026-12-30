import AlertPresenter from './AlertPresenter.js';
import LatticeButton from '../button/LatticeButton.js';
import LatticeIcon from '../icon/LatticeIcon.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Alert
 * @tag ltc-alert
 * @description Alerts display important messages inline or as toast notifications.
 * @usage Call `toast()` to move an alert into a stack at the bottom end of the
 * viewport. The stack sits in the top layer, above modal dialogs, and the alert leaves
 * the DOM when it hides. Without a `duration` attribute, a toast hides itself after five
 * seconds. Reposition the stack by setting `inset` on `.ltc-toast-stack`.
 * @usage `LatticeAlert.toast(message, options)` creates an alert from a message and shows
 * it as a toast. Options are `color`, `icon` (an icon name), `duration` (default 5000),
 * and `closable` (default true).
 * @accessibility Sets `role="alert"` on the host so assistive technology announces open
 * messages. Toasts use the quieter `role="status"` unless their color is `danger`.
 * Closable alerts include a localized close button, and timed alerts pause auto-hide on
 * both pointer hover and keyboard focus.
 *
 * @default-slot body - The alert's content.
 * @slot icon - An icon to show in the alert. Works best with `<ltc-icon>`.
 *
 * @prop {string} text - The alert's text. Set it to change the text after the
 * alert is built; setting `textContent` would remove the elements the alert generates.
 * @prop {string} [color=primary] - The alert's color.
 * @values color: neutral, primary, success, warning, danger
 * @prop {boolean} [open=false] - Reflects the alert's open state. You can toggle this
 * attribute to show and hide the alert, or you can use the show() and hide() methods.
 * @prop {boolean} [closable=false] - Enables a close button that allows the user to
 * dismiss the alert.
 * @prop {number} [duration=Infinity] - The length of time, in milliseconds, the alert
 * will show before closing itself. If the user interacts with the alert before it closes
 * (e.g. moves the mouse over it), the timer will pause. Defaults to Infinity, meaning
 * the alert will not close on its own.
 * @prop {string|null} countdown - Shows a bar that shrinks over the duration, indicating
 * the time left before the alert closes. It shrinks toward the left with rtl and toward
 * the right with ltr, and pauses with the timer.
 * @values countdown: rtl, ltr
 *
 * @method show(): Promise<void> - Shows the alert.
 * @method hide(): Promise<void> - Hides the alert.
 * @method toast(): Promise<void> - Shows the alert as a toast notification. Resolves
 * after the toast hides and leaves the DOM. Call it again on the same alert to reuse it.
 * @method static toast(message: string, options?: AlertToastOptions): LatticeAlert -
 * Creates an alert from a message, shows it as a toast, and returns it.
 * @event ltc-show - Emitted when the alert opens.
 * @event ltc-after-show - Emitted after the alert opens and its animations finish.
 * @event ltc-hide - Emitted when the alert closes.
 * @event ltc-after-hide - Emitted after the alert closes and its animations finish.
 */
class LatticeAlert extends LatticeComponent.present(AlertPresenter) {
    static defaultTagName = 'ltc-alert';
    static dependencies = [LatticeButton, LatticeIcon];

    static toast(message, options) {
        const alert = new this();
        alert.presenter.prepareToast(message, options);
        alert.toast();
        return alert;
    }
}

export default LatticeAlert;
