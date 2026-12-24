export function isMenuItem(element) {
    return Boolean(customElements.get(element.localName)?.isMenuItem);
}

export function menuItemsOf(menu) {
    if (!menu) return [];
    return [...menu.children].filter(isMenuItem);
}

export function closestMenuItem(node) {
    for (let element = node; element; element = element.parentElement)
        if (isMenuItem(element)) return element;
    return null;
}
