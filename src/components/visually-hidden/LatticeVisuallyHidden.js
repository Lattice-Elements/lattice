import VisuallyHiddenPresenter from './VisuallyHiddenPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Visually Hidden
 * @tag ltc-visually-hidden
 * @description Visually hidden content stays available to assistive technology without
 * being shown on the screen. It becomes visible while something inside it has focus, so
 * it also works for skip links.
 * @accessibility Keeps text in the accessibility tree while clipping it visually until
 * focus enters. Use it for skip links, screen-reader-only labels, and status context.
 *
 * @default-slot body - The content to hide visually.
 */
class LatticeVisuallyHidden extends LatticeComponent.present(VisuallyHiddenPresenter) {
    static defaultTagName = 'ltc-visually-hidden';
}

export default LatticeVisuallyHidden;
