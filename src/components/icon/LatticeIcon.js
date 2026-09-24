import IconPresenter from './IconPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Icon
 * @tag ltc-icon
 * @description Icons render an SVG symbol from a registered icon library.
 *
 * @prop {string} [library=default] - The icon library to resolve the icon from.
 * @prop {string} name - The name of the icon within the library.
 */

export default class LatticeIcon extends LatticeComponent.present({
    accessors: [...IconPresenter.properties],
}) {
    static get observedAttributes() { return IconPresenter.properties; }

    constructor() {
        super();
        this.presenter = new IconPresenter(this);
    }
}
