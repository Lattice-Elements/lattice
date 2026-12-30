const NO_NODES = [];

function childNodesOf(element) {
    if (!element) return NO_NODES;
    const nodes = [];
    for (let node = element.firstChild; node; node = node.nextSibling) nodes.push(node);
    return nodes;
}

export default class ButtonControl {
    static matches() {
        return true;
    }

    constructor(presenter, authored) {
        this.presenter = presenter;
        this.authored = authored;
        this.authoredNodes = childNodesOf(authored);
    }

    get element() {
        return this.presenter.control;
    }

    adopt() {
        if (!this.authored) return;
        this.replaceControl(this.authored);
        this.presenter.state.button = this.authored;
    }

    transfers() {
        return true;
    }

    replaceControl(element) {
        const provisional = this.presenter.control;
        this.transferAttributes(provisional, element);
        if (provisional.firstChild) element.append(...provisional.childNodes);
        this.presenter.control = element;
    }

    transferAttributes(provisional, element) {
        const { attributes } = provisional;
        for (let index = 0; index < attributes.length; index++) {
            const { name, value } = attributes[index];
            if (!this.transfers(name) || element.hasAttribute(name)) continue;
            element.setAttribute(name, value);
        }
    }

    update() {
        this.element.disabled = this.presenter.inactive;
    }
}
