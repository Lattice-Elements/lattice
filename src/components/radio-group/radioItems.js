export function isRadio(element) {
    return Boolean(customElements.get(element.localName)?.isRadio);
}

export function radioValue(radio) {
    return radio?.getAttribute('value') ?? null;
}

export function closestRadio(node) {
    for (let element = node; element; element = element.parentElement)
        if (isRadio(element)) return element;
    return null;
}
