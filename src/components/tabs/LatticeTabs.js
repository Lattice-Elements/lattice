import LatticeComponent from '../../core/LatticeComponent.js';
import LatticeTab from '../tab/LatticeTab.js';
import TabsPresenter from './TabsPresenter.js';

/**
 * @name Tabs
 * @tag ltc-tabs
 * @description Tabs choose one value from a row or column of `ltc-tab` elements.
 * Give them a `publish` key and list it in a router's `subscribe` to show the
 * matching `ltc-view`, wherever the router sits in the document. Tabs label the
 * views they control as tab panels for assistive technology. A closable tab's close
 * button, or Delete on the focused tab, removes the tab: the tabs choose the next
 * enabled tab if it was chosen, and routers remove its view. When a tab bar
 * overflows, hovering the arrows at its edges scrolls it.
 * @accessibility Follows the WAI-ARIA Tabs pattern with `role="tablist"`,
 * `aria-orientation`, and roving `tabindex`. Links tabs to subscribed `ltc-view` panels
 * via `aria-controls` and `aria-labelledby`. Supports arrow keys (respecting orientation
 * and RTL), `Home`, `End`, `Enter`/`Space` in manual activation mode, and `Delete` on
 * closable tabs. Keep action buttons outside `ltc-tabs` so `tablist` contains only tabs.
 *
 * @default-slot body - The `ltc-tab` choices, plus any other content for the tab bar.
 *
 * @prop {string|null} value - The value of the chosen tab. Defaults to the first enabled
 * tab.
 * @prop {string[]} selection - The value of the chosen tab in an array, or an empty
 * array, read-only.
 * @prop {string} [placement=top] - The side of the content the tabs sit on. It sets
 * the orientation, the indicator edge, and the arrow keys that move between tabs.
 * @values placement: top, bottom, start, end
 * @prop {string} [activation=auto] - Whether moving focus with the arrow keys also
 * chooses the tab, or waits for Enter or Space.
 * @values activation: auto, manual
 * @prop {string} publish - A key that subscribers, such as routers, use to follow
 * the chosen tab.
 * @prop {boolean} [no-scroll-controls=false] - Hides the arrows that scroll an
 * overflowing tab bar.
 * @event {{ selection: string[], source: 'pointer' | 'keyboard' | 'api' }}
 * ltc-selection-change - Emitted when the selected tab changes. `selection` holds the
 * selected tab's value.
 */
class LatticeTabs extends LatticeComponent.present(TabsPresenter) {
    static defaultTagName = 'ltc-tabs';
    static dependencies = [LatticeTab];
}

export default LatticeTabs;
