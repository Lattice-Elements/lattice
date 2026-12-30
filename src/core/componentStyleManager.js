const styleCollections = new WeakMap();
const staticRoots = new WeakSet();
const LAYER_ORDER = '@layer lattice.components, lattice.states;';
const STATIC_STYLE_SELECTOR
    = 'link[data-lattice-components], style[data-lattice-components]';

function hasStaticComponentStyles(element, root) {
    if (root !== element.ownerDocument) return false;
    if (staticRoots.has(root)) return true;
    if (!root.head?.querySelector(STATIC_STYLE_SELECTOR)) return false;
    staticRoots.add(root);
    return true;
}

function hiddenRule(marker) {
    return `@layer lattice.states {\n.${marker}[hidden] { display: none; }\n}`;
}

function styleTarget(element, root) {
    return root === element.ownerDocument ? root.head : root;
}

function createStyleCollection(element, root) {
    const styleElement = element.ownerDocument.createElement('style');
    styleElement.dataset.lattice = '';
    styleElement.append(LAYER_ORDER);
    styleTarget(element, root).append(styleElement);
    const styleEntry = { styleElement, styles: new Set() };
    styleCollections.set(root, styleEntry);
    return styleEntry;
}

function stylesForElement(element, root) {
    const existing = styleCollections.get(root);
    if (!existing) return createStyleCollection(element, root);
    if (!existing.styleElement.isConnected)
        styleTarget(element, root).append(existing.styleElement);
    return existing;
}

function appendStyles(styleCollection, styles) {
    if (styleCollection.styles.has(styles)) return;
    styleCollection.styleElement.append(`@layer lattice.components {\n${styles}\n}`);
    styleCollection.styles.add(styles);
}

export function registerStyles(element) {
    const styles = element.constructor.Presenter?.styles;
    if (!styles) return;

    const root = element.getRootNode();
    const registered = styleCollections.get(root)?.styles.has(styles);
    if (!registered && hasStaticComponentStyles(element, root)) return;

    const styleCollection = stylesForElement(element, root);
    if (styleCollection.styles.has(styles)) return;

    for (const part of [].concat(styles))
        appendStyles(styleCollection, part);
    styleCollection.styleElement.append(hiddenRule(element.constructor.defaultTagName));
    styleCollection.styles.add(styles);
}
