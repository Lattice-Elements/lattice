import LatticeComponent from '../../core/LatticeComponent.js';
import ViewPresenter from './ViewPresenter.js';

/**
 * @name View
 * @tag ltc-view
 * @description Content which can be lazily rendered.
 * @accessibility Inactive views are hidden from both visual rendering and assistive
 * technology. When controlled by `ltc-tabs` via `ltc-router`, active and inactive views
 * receive `role="tabpanel"` and `aria-labelledby` automatically.
 *
 * @prop {boolean} [active=false] - Corresponds to the view's display state.
 * @prop {string|null} value - The value for the view, used to work with a parent
 * ltc-router.
 *
 * @method activate(): void - Clones the view's only child into the view when that child
 * is a template. Views call it when they become active.
 */
class LatticeView extends LatticeComponent.present(ViewPresenter) {
    static defaultTagName = 'ltc-view';
    static isView = true;

    activate() {
        if (this.children.length !== 1) return;
        const template = this.querySelector(':scope > template');
        if (template) this.append(template.content.cloneNode(true));
    }
}

export default LatticeView;
