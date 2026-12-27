import DrawerPresenter from './DrawerPresenter.js';
import LatticeButton from '../button/LatticeButton.js';
import LatticeIcon from '../icon/LatticeIcon.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Drawer
 * @tag ltc-drawer
 * @description Drawers slide in from an edge of the page to show secondary content,
 * such as navigation, filters, or details. A drawer is a native modal dialog, so the
 * rest of the page is inert while it is open and focus returns to the previously
 * focused element when it closes. A contained drawer instead slides in from an edge of
 * its nearest positioned ancestor, without a backdrop, and leaves the rest of the page
 * usable. Opening emits ltc-show and ltc-after-show; closing emits ltc-hide and
 * ltc-after-hide. The close button, Escape while focus is inside the drawer, and clicks
 * outside a light-dismiss drawer first emit a cancelable ltc-request-close whose
 * detail.source is close-button, keyboard, or overlay. Any element with
 * data-drawer="close" inside the drawer closes it when clicked.
 * @accessibility Built on native `<dialog>`: modal drawers use `showModal()` (inert
 * background and focus restoration), while `contained` drawers open non-modally and close
 * on `Escape` while focus is inside. Links to the header title with `aria-labelledby` (or
 * `aria-label` when `no-header` is set) and includes a localized close button. Always
 * provide a `label`.
 *
 * @default-slot body - The drawer's main content.
 * @slot label - The drawer's label. Use the label attribute for plain text.
 * @slot header-actions - Actions shown in the header before the close button, usually
 * icon buttons.
 * @slot footer - The drawer's footer, usually buttons for its actions.
 *
 * @prop {boolean} [open=false] - Whether the drawer is open.
 * @prop {string|null} label - The drawer's label. Give every drawer a label, even with
 * noHeader, so assistive technology can name it.
 * @prop {string} [placement=end] - The edge the drawer slides in from. Start and end
 * follow the text direction.
 * @values placement: top, end, bottom, start
 * @prop {boolean} [contained=false] - Opens the drawer inside its nearest positioned
 * ancestor instead of above the page. Takes effect the next time the drawer opens.
 * @prop {boolean} [noHeader=false] - Hides the header, including the close button.
 * Provide another way to close the drawer.
 * @prop {boolean} [lightDismiss=false] - Closes the drawer when the user clicks outside
 * it.
 *
 * @method show(): Promise<void> - Opens the drawer. Returns a promise that resolves
 * after it opens.
 * @method hide(): Promise<void> - Closes the drawer. Returns a promise that resolves
 * after it closes.
 * @event ltc-show - Emitted when the drawer opens.
 * @event ltc-after-show - Emitted after the drawer opens and its transitions finish.
 * @event ltc-hide - Emitted when the drawer closes.
 * @event ltc-after-hide - Emitted after the drawer closes and its transitions finish.
 * @event {{ source: 'close-button' | 'keyboard' | 'overlay' }} ltc-request-close -
 * Emitted when the user tries to close the drawer with the close button, Escape, or,
 * with `light-dismiss`, a click outside it. Call `preventDefault()` to keep it open.
 */
class LatticeDrawer extends LatticeComponent.present(DrawerPresenter) {
    static defaultTagName = 'ltc-drawer';
    static dependencies = [LatticeButton, LatticeIcon];
}

export default LatticeDrawer;
