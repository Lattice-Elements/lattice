import LatticeComponent from '../../core/LatticeComponent.js';
import TabPresenter from './TabPresenter.js';

/**
 * @name Tab
 * @tag ltc-tab
 * @description Tabs are the choices inside `ltc-tabs`. Their value is what the tabs
 * publish when the tab is chosen.
 * @accessibility Exposes `role="tab"` with `aria-selected`, `aria-disabled`, and
 * `aria-controls` managed by `ltc-tabs`. For closable tabs, the close icon is marked
 * `aria-hidden="true"` to avoid nested interactive controls inside `role="tab"`; keyboard
 * users close the focused tab with `Delete`.
 *
 * @default-slot body - The tab's label.
 *
 * @prop {string} text - The tab's label text. Set it to change the label after the tab
 * is built; the close button stays in place.
 * @prop {boolean} [active=false] - Draws the tab as the chosen one. The parent tabs
 * manage it from their value.
 * @prop {boolean} [disabled=false] - Disables the tab and skips it during keyboard
 * navigation.
 * @prop {string|null} value - The value the tabs take when this tab is chosen.
 * @prop {boolean} [closable=false] - Adds a button that closes the tab.
 * @event {{ source: 'pointer' | 'keyboard' }} ltc-close - Emitted when the user closes a
 * closable tab. Call `preventDefault()` to keep the tab; otherwise the tabs remove it.
 */
class LatticeTab extends LatticeComponent.present(TabPresenter) {
    static defaultTagName = 'ltc-tab';
    static isTab = true;
}

export default LatticeTab;
