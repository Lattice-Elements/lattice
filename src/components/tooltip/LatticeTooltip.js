import LatticeComponent from '../../core/LatticeComponent.js';
import LatticePopup from '../popup/LatticePopup.js';
import TooltipPresenter from './TooltipPresenter.js';

/*
 * @name Tooltip
 * @tag ltc-tooltip
 * @description Tooltips display additional information based on a specific action. The
 * tooltip renders in the browser's top layer, so overflowing or transformed containers
 * never clip it, and its target is described by the tooltip text. Escape closes it.
 * Opening and closing emit ltc-show and ltc-hide. Adjust the hover timing with
 * --ltc-tooltip-show-delay and --ltc-tooltip-hide-delay, and the appearance with
 * --ltc-tooltip-max-width, --ltc-tooltip-background, and --ltc-tooltip-arrow-size.
 * @accessibility Follows the WAI-ARIA Tooltip pattern. Assigns `role="tooltip"` to the
 * popup text, links the trigger element via `aria-describedby`, opens on both hover and
 * keyboard focus, and dismisses on `Escape`. Place tooltips on focusable controls and
 * avoid putting interactive elements inside tooltip content.
 *
 * @default-slot body - The tooltip's target element. Only the first element is used.
 * @slot content - Rich content for the tooltip. Overrides the content attribute.
 *
 * @prop {string|null} content - The tooltip's text content.
 * @prop {string} [placement=top] - The preferred placement of the tooltip. The actual
 * placement may vary to keep the tooltip inside the viewport.
 * @values placement: top, top-start, top-end, bottom, bottom-start, bottom-end, right,
 * right-start, right-end, left, left-start, left-end
 * @prop {boolean} [disabled=false] - Disables the tooltip so it will not show.
 * @prop {number} [distance=8] - The distance in pixels between the tooltip and its
 * target.
 * @prop {boolean} [open=false] - Indicates whether the tooltip is open. You can toggle
 * this attribute to show and hide the tooltip, or use the show() and hide() methods.
 * @prop {number} [skidding=0] - The distance in pixels to slide the tooltip along its
 * target.
 * @prop {TooltipTriggers} trigger - The actions that show the tooltip, separated by
 * spaces. Defaults to hover focus. Use manual to control the tooltip only through open,
 * show(), and hide().
 * @values trigger: hover, focus, click, manual
 *
 * @method show(): void - Shows the tooltip.
 * @method hide(): void - Hides the tooltip.
 * @event ltc-show - Emitted when the tooltip opens.
 * @event ltc-hide - Emitted when the tooltip closes.
 */
class LatticeTooltip extends LatticeComponent.present(TooltipPresenter) {
    static defaultTagName = 'ltc-tooltip';
    static dependencies = [LatticePopup];
}

export default LatticeTooltip;
