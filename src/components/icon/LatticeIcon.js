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
class LatticeIcon extends LatticeComponent.present(IconPresenter) {
    static defaultTagName = 'ltc-icon';
}

export default LatticeIcon;
