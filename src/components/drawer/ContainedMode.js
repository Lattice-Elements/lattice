export default class ContainedMode {
    constructor(presenter) {
        this.presenter = presenter;
        this.dialog = presenter.dialog;
        this.pressedOutside = false;
        this.handlePointerDown = event => this.notePress(event);
        this.handleClick = event => this.dismissOutside(event);
        this.handleKeyDown = event => this.dismissOnEscape(event);
    }

    get view() {
        return this.dialog.ownerDocument.defaultView;
    }

    open() {
        this.dialog.show();
        this.view.addEventListener('pointerdown', this.handlePointerDown, true);
        this.view.addEventListener('click', this.handleClick);
        this.view.addEventListener('keydown', this.handleKeyDown);
    }

    closed() {
        this.view.removeEventListener('pointerdown', this.handlePointerDown, true);
        this.view.removeEventListener('click', this.handleClick);
        this.view.removeEventListener('keydown', this.handleKeyDown);
        this.pressedOutside = false;
    }

    isOutside(event) {
        return !event.composedPath().includes(this.dialog);
    }

    notePress(event) {
        this.pressedOutside = this.isOutside(event);
    }

    dismissOutside(event) {
        const pressedOutside = this.pressedOutside;
        this.pressedOutside = false;
        if (!pressedOutside || !this.isOutside(event)) return;
        if (!this.presenter.lightDismiss || !this.presenter.open) return;
        this.presenter.requestClose('overlay');
    }

    dismissOnEscape(event) {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        if (!this.dialog.contains(event.target)) return;
        event.preventDefault();
        this.presenter.requestClose('keyboard');
    }
}
