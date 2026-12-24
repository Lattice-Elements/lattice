export function element(name, options = {}) {
    const node = document.createElement(name);
    if (options.className) node.className = options.className;
    if (options.text !== undefined) node.textContent = options.text;
    for (const [attribute, value] of Object.entries(options.attributes ?? {}))
        node.setAttribute(attribute, value);
    return node;
}
