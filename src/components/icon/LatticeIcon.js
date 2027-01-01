import IconPresenter from './IconPresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Icon
 * @tag ltc-icon
 * @description Icons render an SVG symbol from a registered icon library or from a URL.
 * @usage Write an `<svg>` inside an icon without `name` or `src` to give your own SVG the
 * icon's sizing and alignment. Lattice doesn't sanitize it, and setting `name` or `src`
 * replaces it.
 * @accessibility Decorative by default; add `aria-hidden="true"` when adjacent to text.
 * If an icon conveys meaning on its own without text, give it `role="img"` and an
 * `aria-label`, or place it inside a labeled button.
 *
 * @prop {string} [library=default] - The icon library to resolve the icon from.
 * @prop {string|null} name - The name of the icon within the library.
 * @prop {string|null} src - The URL of a single SVG file to render instead of a library
 * icon. Each URL is requested once and shared by every icon that uses it. Ignored while
 * `name` is set. The SVG becomes part of the page, so only use URLs you trust.
 * @event ltc-load - Emitted when the icon's SVG loads and renders.
 * @event {{ error: Error }} ltc-error - Emitted when the icon can't load, such as when
 * its library or name doesn't exist. An icon whose library is registered later loads
 * then and emits `ltc-load`.
 */
class LatticeIcon extends LatticeComponent.present(IconPresenter) {
    static defaultTagName = 'ltc-icon';
}

export default LatticeIcon;
