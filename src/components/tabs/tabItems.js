export function isTab(element) {
    return Boolean(customElements.get(element.localName)?.isTab);
}

export function tabsOf(host) {
    return [...host.children].filter(isTab);
}

export function tabValue(tab) {
    return tab?.getAttribute('value') ?? null;
}

export function isEnabledTab(tab) {
    return !tab.hasAttribute('disabled');
}

export function closestTab(host, node) {
    for (let element = node; element && element !== host; element = element.parentElement)
        if (element.parentElement === host && isTab(element)) return element;
    return null;
}

export function isCloseButton(tab, node) {
    return node.closest('[data-slot="close"]')?.parentElement === tab;
}
