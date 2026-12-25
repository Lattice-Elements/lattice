export default class ContainedMode {
    constructor(presenter) {
        this.presenter = presenter;
        this.dialog = presenter.dialog;
        this.handlePointerDown = event => this.dismissOutside(event);
        this.handleKeyDown = event => this.dismissOnEscape(event);
    }

    get view() {
        return this.dialog.ownerDocument.defaultView;
    }

    open() {
        this.dialog.show();
        this.view.addEventListener('pointerdown', this.handlePointerDown, true);
        this.view.addEventListener('keydown', this.handleKeyDown);
    }

    closed() {
        this.view.removeEventListener('pointerdown', this.handlePointerDown, true);
        this.view.removeEventListener('keydown', this.handleKeyDown);
    }

    dismissOutside(event) {
        if (!this.presenter.lightDismiss) return;
        if (event.composedPath().includes(this.dialog)) return;
        this.presenter.requestClose('overlay');
    }

    dismissOnEscape(event) {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        if (!this.dialog.contains(event.target)) return;
        event.preventDefault();
        this.presenter.requestClose('keyboard');
    }
}
