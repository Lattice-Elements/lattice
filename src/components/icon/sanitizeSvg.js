const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const BLOCKED_ELEMENTS = new Set(['script', 'foreignobject', 'handler', 'style']);
const ANIMATION_ELEMENTS = new Set([
    'animate',
    'animatemotion',
    'animatetransform',
    'set',
]);
const URL_ATTRIBUTES = new Set(['href', 'xlink:href', 'src', 'action', 'formaction']);
const CONTROL_AND_SPACE = /[\u0000-\u0020\u007f]+/g;
const UNSAFE_PROTOCOL = /^(?:javascript|vbscript|data):/i;

function normalizeUrl(value) {
    return value.replace(CONTROL_AND_SPACE, '');
}

function isUnsafeUrl(value) {
    return UNSAFE_PROTOCOL.test(normalizeUrl(value));
}

function isUnsafeAnimationTarget(value) {
    if (!value) return false;
    const target = value.trim().toLowerCase();
    return target.startsWith('on') || URL_ATTRIBUTES.has(target);
}

function isBlockedElement(element) {
    if (element.namespaceURI !== SVG_NAMESPACE) return true;
    const name = element.localName.toLowerCase();
    if (BLOCKED_ELEMENTS.has(name)) return true;
    if (!ANIMATION_ELEMENTS.has(name)) return false;
    return isUnsafeAnimationTarget(element.getAttribute('attributeName'));
}

function isUnsafeAttribute(element, attr) {
    const name = attr.name.toLowerCase();
    if (name.startsWith('on')) return true;
    if (!URL_ATTRIBUTES.has(name)) return false;
    if (element.localName.toLowerCase() === 'use')
        return !attr.value.trim().startsWith('#');
    return isUnsafeUrl(attr.value);
}

function sanitizeAttributes(element) {
    for (const attr of Array.from(element.attributes))
        if (isUnsafeAttribute(element, attr)) element.removeAttributeNode(attr);
}

export function sanitizeSvg(content) {
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_ELEMENT);
    const removed = [];
    while (walker.nextNode()) {
        const element = walker.currentNode;
        if (isBlockedElement(element)) {
            removed.push(element);
            continue;
        }
        sanitizeAttributes(element);
    }
    for (const element of removed) element.remove();
}
