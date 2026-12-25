import LatticeComponent from '../../core/LatticeComponent.js';
import TabPresenter from './TabPresenter.js';

/**
 * @name Tab
 * @tag ltc-tab
 * @page tabs
 * @description Tabs are the choices inside `ltc-tabs`. Their value is what the tabs
 * publish when the tab is chosen.
 *
 * @default-slot body - The tab's label.
 *
 * @prop {boolean} [active=false] - Draws the tab as the chosen one. The parent tabs
 * manage it from their value.
 * @prop {boolean} [disabled=false] - Disables the tab and skips it during keyboard
 * navigation.
 * @prop {string} value - The value the tabs take when this tab is chosen.
 * @prop {boolean} [closable=false] - Adds a button that closes the tab.
 */
class LatticeTab extends LatticeComponent.present(TabPresenter) {
    static defaultTagName = 'ltc-tab';
    static isTab = true;
}

export default LatticeTab;
