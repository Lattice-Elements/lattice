import LatticeComponent from '../../core/LatticeComponent.js';
import RouterPresenter from './RouterPresenter.js';

/**
 * @name Router
 * @tag ltc-router
 * @description Chooses to render a view based on a provided value.
 *
 * @prop {string} [transition=none] - The transition to use when the view changes.
 * @values transition: none, fade, carousel
 */
class LatticeRouter extends LatticeComponent.present(RouterPresenter) {
    static defaultTagName = 'ltc-router';

    onSelectionChange(selection) {
        if (!selection.length) return;
        this.value = selection.at(-1);
    }
}

export default LatticeRouter;
