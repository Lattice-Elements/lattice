import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeTab from '../tab/LatticeTab.js';
import TabsPresenter from './TabsPresenter.js';

/**
 * @name Tabs
 * @tag ltc-tabs
 * @description Tabs choose one value from a row or column of `ltc-tab` elements.
 * Give them a `publish` key and list it in a router's `subscribe` to show the
 * matching `ltc-view`, wherever the router sits in the document. Tabs label the
 * views they control as tab panels for assistive technology. Every change to the
 * chosen tab emits ltc-selection-change whose detail.source is pointer, keyboard, or
 * api.
 *
 * @default-slot body - The `ltc-tab` choices, plus any other content for the tab bar.
 *
 * @prop {string} value - The value of the chosen tab. Defaults to the first enabled
 * tab.
 * @prop {string} [placement=top] - The side of the content the tabs sit on. It sets
 * the orientation, the indicator edge, and the arrow keys that move between tabs.
 * @values placement: top, bottom, start, end
 * @prop {string} [activation=auto] - Whether moving focus with the arrow keys also
 * chooses the tab, or waits for Enter or Space.
 * @values activation: auto, manual
 * @prop {string} publish - A key that subscribers, such as routers, use to follow
 * the chosen tab.
 */
class LatticeTabs extends LatticeComponent.present(TabsPresenter) {
    static defaultTagName = 'ltc-tabs';
    static dependencies = [LatticeTab];
}

export default LatticeTabs;
