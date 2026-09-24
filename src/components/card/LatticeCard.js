import LatticeComponent from '../../core/LatticeComponent.js';
import CardPresenter from './CardPresenter.js';

/*
 * @name Card
 * @tag ltc-card
 * @description Cards group related content and actions in a contained surface.
 *
 * @slot media - Decorative media rendered above the card's content.
 * @slot header - Content rendered in the card's header area.
 * @default-slot body - The card's main content.
 * @slot footer - Content rendered in the card's footer area.
 *
 * @prop {string} [size=medium] - The card's size.
 * @values size: small, medium, large
 * @prop {string} [variant=solid] - The card's style variant.
 * @values variant: solid, accent, filled, outline, plain, text
 */

export default class LatticeCard extends LatticeComponent.present({
    accessors: [...CardPresenter.properties]
}) {
    static get observedAttributes() { return CardPresenter.properties; }

    constructor() {
        super();
        this.presenter = new CardPresenter(this);
    }
}
