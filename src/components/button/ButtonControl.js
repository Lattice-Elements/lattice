import { childNodesOf } from '../../core/shared.js';

export default class ButtonControl {
    static matches() {
        return true;
    }

    constructor(presenter, authored) {
        this.presenter = presenter;
        this.authored = authored;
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
        if (element === this.authored)
            this.presenter.state.authoredNodes = childNodesOf(element);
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
