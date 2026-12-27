import LatticeComponent from '../../core/LatticeComponent.js';
import PopupPresenter from './PopupPresenter.js';

/*
 * @name Popup
 * @tag ltc-popup
 * @description Popup is a utility that anchors floating content to another element. An
 * active popup renders in the top layer, so ancestors with overflow, transforms, or
 * stacking contexts never clip or cover it. When its content is taller than the space
 * available, it scrolls with the mouse wheel and with arrow buttons at its edges. While
 * its anchor is scrolled out of view, the popup is hidden.
 * @accessibility Low-level positioning primitive with no imposed ARIA role. Its scroll
 * buttons and hover bridge are marked `aria-hidden="true"`. Higher-level widgets
 * (`ltc-dropdown`, `ltc-select`, `ltc-tooltip`) layer the appropriate roles and focus
 * management on top of it.
 *
 * @default-slot body - The popup's content.
 * @slot anchor - The element the popup is anchored to. If the anchor lives outside the
 * popup, use the anchor attribute or property instead.
 *
 * @prop {string|Element|VirtualElement|null} anchor - The id of an element to anchor to.
 * The property also accepts an element, or a virtual element with a
 * getBoundingClientRect() method.
 * @prop {boolean} [active=false] - Shows the popup and keeps it positioned.
 * @prop {string} [placement=top] - The preferred placement. The actual placement may
 * change to keep the popup in view when flip or shift is set.
 * @values placement: top, top-start, top-end, bottom, bottom-start, bottom-end, right,
 * right-start, right-end, left, left-start, left-end
 * @prop {string} [boundary=viewport] - The area that flip, shift, and autoSize keep the
 * popup inside of. With scroll, the popup also stays inside the anchor's scrolling
 * containers and is clipped by them, as if it were not in the top layer.
 * @values boundary: viewport, scroll
 * @prop {number} [distance=0] - The distance in pixels between the popup and its anchor.
 * @prop {number} [skidding=0] - The distance in pixels to slide the popup along its
 * anchor.
 * @prop {boolean} [arrow=false] - Adds an arrow pointing at the anchor. Style it with
 * --ltc-popup-arrow-size and --ltc-popup-arrow-color.
 * @prop {string} [arrowPlacement=anchor] - Aligns the arrow to the anchor's center, or to
 * the start, end, or center of the popup.
 * @values arrowPlacement: anchor, start, end, center
 * @prop {number} [arrowPadding=10] - The minimum distance in pixels between the arrow and
 * the popup's edges.
 * @prop {boolean} [flip=false] - Moves the popup to the opposite side when it does not
 * fit at its preferred placement.
 * @prop {string[]} flipFallbackPlacements - Placements to try, in order, when the
 * preferred placement does not fit. The attribute separates them with spaces.
 * @prop {string} [flipFallbackStrategy=best-fit] - Where to place the popup when no
 * placement fits.
 * @values flipFallbackStrategy: best-fit, initial
 * @prop {number} [flipPadding=0] - The padding in pixels between the popup and the
 * boundary when flipping.
 * @prop {boolean} [shift=false] - Slides the popup along its anchor to keep it in view.
 * @prop {number} [shiftPadding=0] - The padding in pixels between the popup and the
 * boundary when shifting.
 * @prop {string|null} autoSize - Limits the popup's size to the space available. Content
 * that does not fit scrolls.
 * @values autoSize: horizontal, vertical, both
 * @prop {number} [autoSizePadding=0] - The padding in pixels between the popup and the
 * boundary when sizing.
 * @prop {string|null} sync - Matches the popup's width, height, or both to its anchor's.
 * The min- values only grow the popup to the anchor's size and never shrink it.
 * @values sync: width, height, both, min-width, min-height, min-both
 * @prop {boolean} [hoverBridge=false] - Fills the gap between the anchor and the popup
 * with an invisible element, so the pointer can travel between them without leaving.
 *
 * @method reposition(): void - Forces the popup to recalculate and reposition itself.
 * @event ltc-reposition - Emitted each time the popup is positioned.
 */
export default class LatticePopup extends LatticeComponent.present(PopupPresenter) {
    static defaultTagName = 'ltc-popup';
}
