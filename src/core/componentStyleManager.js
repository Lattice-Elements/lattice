const styleCollections = new WeakMap();

function createStyleCollection(element, root) {
    const styleElement = element.ownerDocument.createElement('style');
    styleElement.dataset.lattice = '';
    const target = root === element.ownerDocument ? root.head : root;
    target.prepend(styleElement);
    const styleEntry = { styleElement, styles: new Set() };
    styleCollections.set(root, styleEntry);
    return styleEntry;
}

function stylesForElement(element) {
    const root = element.getRootNode();
    return styleCollections.get(root)
        || createStyleCollection(element, root);
}

function appendStyles(element, styleCollection, styles) {
    if (styleCollection.styles.has(styles)) return;
    const cssText = element.ownerDocument.createTextNode(
        `@layer lattice {\n${styles}\n}`
    );
    styleCollection.styleElement.append(cssText);
    styleCollection.styles.add(styles);
}

export function registerStyles(element) {
    const styles = element.constructor.Presenter?.styles;
    if (!styles) return;

    const styleCollection = stylesForElement(element);
    if (styleCollection.styles.has(styles)) return;

    for (const part of [].concat(styles))
        appendStyles(element, styleCollection, part);
    styleCollection.styles.add(styles);
}
