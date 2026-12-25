const styleCollections = new WeakMap();
const LAYER_ORDER = '@layer lattice.components, lattice.states;';

function hiddenRule(marker) {
    return `@layer lattice.states {\n.${marker}[hidden] { display: none; }\n}`;
}

function createStyleCollection(element, root) {
    const styleElement = element.ownerDocument.createElement('style');
    styleElement.dataset.lattice = '';
    styleElement.append(LAYER_ORDER);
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

function appendStyles(styleCollection, styles) {
    if (styleCollection.styles.has(styles)) return;
    styleCollection.styleElement.append(`@layer lattice.components {\n${styles}\n}`);
    styleCollection.styles.add(styles);
}

export function registerStyles(element) {
    const styles = element.constructor.Presenter?.styles;
    if (!styles) return;

    const styleCollection = stylesForElement(element);
    if (styleCollection.styles.has(styles)) return;

    for (const part of [].concat(styles))
        appendStyles(styleCollection, part);
    styleCollection.styleElement.append(hiddenRule(element.constructor.defaultTagName));
    styleCollection.styles.add(styles);
}
