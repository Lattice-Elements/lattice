export function isRadio(element) {
    return Boolean(customElements.get(element.localName)?.isRadio);
}

function acceptRadio(element) {
    return isRadio(element) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
}

export function radiosIn(container) {
    const walker = container.ownerDocument.createTreeWalker(
        container, NodeFilter.SHOW_ELEMENT, acceptRadio);
    const radios = [];
    for (let radio = walker.firstChild(); radio; radio = walker.nextSibling())
        radios.push(radio);
    return radios;
}

export function isButtonRadio(radio) {
    return radio.getAttribute('variant') === 'button';
}

export function radioValue(radio) {
    return radio?.getAttribute('value') ?? null;
}

export function closestRadio(node) {
    for (let element = node; element; element = element.parentElement)
        if (isRadio(element)) return element;
    return null;
}
