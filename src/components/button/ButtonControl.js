export default class ButtonControl {
    static matches() {
        return true;
    }

    constructor(presenter) {
        this.presenter = presenter;
    }

    get element() {
        return this.presenter.control;
    }

    adopt() {}

    hydrate(element) {
        this.presenter.state.button = element;
    }

    update() {
        this.element.disabled = this.presenter.inactive;
    }
}
