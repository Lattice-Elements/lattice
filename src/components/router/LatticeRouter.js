import LatticeComponent from '../../core/LatticeComponent.js';
import RouterPresenter from './RouterPresenter.js';

/**
 * @name Router
 * @tag ltc-router
 * @description Routers show the child `ltc-view` whose value matches their own and
 * can animate between views. A router follows the selection of any element whose
 * `publish` key it lists in `subscribe`, such as tabs or a tree, wherever that
 * element sits in the document. Mark an ancestor with `ltc-scope` to keep keys local
 * to a repeated fragment.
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
