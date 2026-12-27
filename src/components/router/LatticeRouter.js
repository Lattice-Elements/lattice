import LatticeComponent from '../../core/LatticeComponent.js';
import RouterPresenter from './RouterPresenter.js';

/**
 * @name Router
 * @tag ltc-router
 * @description Routers display the child `ltc-view` matching their current value, with
 * optional view transitions. They can follow any element whose `publish` key they list
 * in `subscribe` (scoped to an ancestor marked `ltc-scope` when needed).
 * @accessibility Neutral view switcher. When subscribed to `ltc-tabs`, its `ltc-view`
 * children automatically receive `role="tabpanel"` and `aria-labelledby` pointing to
 * their corresponding tabs.
 *
 * @prop {string|null} value - The value of the view to show. Defaults to the first view.
 * @prop {string|null} [transition=none] - The transition to use when the view changes.
 * @values transition: none, fade, carousel
 * @prop {string} subscribe - Space-separated `publish` keys whose selection the
 * router follows.
 *
 * @method onSelectionChange(selection: string[]): void - Shows the view matching the
 * last value of a published selection.
 * @method onRemoval(values: string[]): void - Removes the views matching published
 * values, such as those of closed tabs.
 */
class LatticeRouter extends LatticeComponent.present(RouterPresenter) {
    static defaultTagName = 'ltc-router';
}

export default LatticeRouter;
