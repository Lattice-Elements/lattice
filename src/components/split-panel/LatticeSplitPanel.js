import SplitPanelPresenter from './SplitPanelPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Split Panel
 * @tag ltc-split-panel
 * @description Split panels display two adjacent panels and let the user resize them by
 * dragging the divider between them, or by focusing it and using the arrow keys, Home,
 * End, and Enter to collapse or restore the primary panel. Each panel is a single child
 * element. Hide a panel with the hidden attribute to let the other fill the split panel;
 * the divider position is kept for when it returns. Every change to the position emits
 * ltc-reposition whose detail.source is pointer, keyboard, resize, or api.
 * @accessibility Follows the WAI-ARIA Window Splitter pattern. The divider exposes
 * `role="separator"`, `tabindex="0"` (removed when disabled), `aria-valuemin="0"`,
 * `aria-valuemax="100"`, `aria-valuenow`, `aria-orientation`, `aria-controls` pointing to
 * the primary panel, and a localized `aria-label`. Supports arrow keys (`Shift` for 10%
 * steps), `Home`, `End`, and `Enter` to collapse or restore.
 *
 * @slot start - The start panel. Use one element.
 * @slot end - The end panel. Use one element.
 * @slot divider - Content shown in the divider, such as a handle icon.
 *
 * @prop {number} [position=50] - The divider's distance from the primary panel's edge, as
 * a percentage from 0 to 100.
 * @prop {number} positionInPixels - The divider's distance from the primary panel's edge,
 * in pixels.
 * @prop {boolean} [vertical=false] - Stacks the panels vertically.
 * @prop {boolean} [disabled=false] - Prevents the user from resizing the panels.
 * @prop {string|null} primary - The panel that keeps its size when the split panel is
 * resized. Without one, both panels resize proportionally.
 * @values primary: start, end
 * @prop {string|SnapFunction} snap - Space-separated positions the divider snaps to,
 * measured from the primary panel's edge in pixels or percentages, with repeat() for
 * repeating intervals, such as "100px 50% repeat(10%)". Also accepts a function that
 * receives { pos, size, snapThreshold, isRtl, vertical } and returns the snapped
 * position in pixels, or null to leave it unsnapped.
 * @prop {number} [snapThreshold=12] - How close, in pixels, the divider must be to a snap
 * position before it snaps.
 * @event {{ source: 'pointer' | 'keyboard' | 'resize' | 'api' }} ltc-reposition -
 * Emitted when the divider's position changes. `source` says whether the user dragged
 * it, moved it with the keyboard, the split panel resized, or the `position` property
 * changed.
 */
class LatticeSplitPanel extends LatticeComponent.present(SplitPanelPresenter) {
    static defaultTagName = 'ltc-split-panel';
}

export default LatticeSplitPanel;
