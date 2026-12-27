import AlertPresenter from './AlertPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Alert
 * @tag ltc-alert
 * @description Alerts display important messages inline.
 * @accessibility Sets `role="alert"` on the host so assistive technology announces open
 * messages. Closable alerts include a localized close button, and timed alerts pause
 * auto-hide on both pointer hover and keyboard focus.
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
 * (e.g. moves the mouse over it), the timer will restart. Defaults to Infinity, meaning
 * the alert will not close on its own.
 * @prop {string|null} countdown - Enables a countdown that indicates the remaining time
 * the alert will be displayed. Typically used to indicate the remaining time before a
 * whole app refresh.
 * @values countdown: rtl, ltr
 *
 * @method show(): Promise<void> - Shows the alert.
 * @method hide(): Promise<void> - Hides the alert.
 * @event ltc-show - Emitted when the alert opens.
 * @event ltc-after-show - Emitted after the alert opens and its animations finish.
 * @event ltc-hide - Emitted when the alert closes.
 * @event ltc-after-hide - Emitted after the alert closes and its animations finish.
 */
class LatticeAlert extends LatticeComponent.present(AlertPresenter) {
    static defaultTagName = 'ltc-alert';
}

export default LatticeAlert;
