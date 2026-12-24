import { addAttributeToken, uniqueId } from '../../core/shared.js';
import { viewsOf, viewValue } from '../router/routerViews.js';

function ensureId(element, prefix) {
    element.id ||= uniqueId(element.ownerDocument, prefix);
    return element.id;
}

function linkPanel(tab, view) {
    addAttributeToken(tab, 'aria-controls', ensureId(view, 'ltc-tab-panel'));
    view.setAttribute('role', 'tabpanel');
    view.setAttribute('aria-labelledby', ensureId(tab, 'ltc-tab'));
}

export function linkTabPanels(tabsByValue, subscriber) {
    for (const view of viewsOf(subscriber)) {
        const tab = tabsByValue.get(viewValue(view));
        if (!tab) continue;
        linkPanel(tab, view);
    }
}
