function createPart(document, tagName, className) {
    const part = document.createElement(tagName);
    part.className = className;
    return part;
}

export function createTriggerParts(document) {
    const trigger = createPart(document, 'div', 'ltc-select-combobox');
    const display = createPart(document, 'span', 'ltc-select-display');
    const clear = createPart(document, 'button', 'ltc-select-clear');
    clear.type = 'button';
    clear.tabIndex = -1;
    trigger.append(display, clear);
    return { trigger, display, clear };
}
