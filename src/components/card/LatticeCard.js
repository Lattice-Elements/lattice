import LatticeComponent from '../../core/LatticeComponent.js';
import CardPresenter from './CardPresenter.js';

/*
 * @name Card
 * @tag ltc-card
 * @description Cards group related content and actions in a contained surface.
 * @accessibility Neutral container with no forced landmark role. Use semantic headings
 * (`<h2>`, `<h3>`) inside the `header` slot to preserve document outline order, and give
 * decorative images in `media` an empty `alt=""`.
 *
 * @slot media - Decorative media rendered above the card's content.
 * @slot header - Content rendered in the card's header area.
 * @default-slot body - The card's main content.
 * @slot footer - Content rendered in the card's footer area.
 *
 * @prop {string} [size=medium] - The card's size.
 * @values size: small, medium, large
 * @prop {string|null} [variant=solid] - The card's style variant.
 * @values variant: solid, accent, filled, outline, plain, text
 */
class LatticeCard extends LatticeComponent.present(CardPresenter) {
    static defaultTagName = 'ltc-card';
}

export default LatticeCard;
