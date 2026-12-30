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

    update() {
        this.element.disabled = this.presenter.inactive;
    }
}
