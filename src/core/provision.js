export function resolveItems(items) {
    return typeof items === 'function' ? items() : items ?? [];
}

export function hasItems(items) {
    return typeof items === 'function' || Boolean(items?.length);
}

function provisionNode(document, provision, tagName, item, nest) {
    if (provision.isDivider?.(item)) return document.createElement('ltc-divider');
    const element = document.createElement(tagName);
    provision.render(element, item);
    if (hasItems(item.items)) nest(element, { ...provision, items: item.items });
    return element;
}

export function provisionNodes(document, provision, tagName, nest = () => {}) {
    const nodes = [];
    for (const item of resolveItems(provision.items))
        nodes.push(provisionNode(document, provision, tagName, item, nest));
    return nodes;
}
