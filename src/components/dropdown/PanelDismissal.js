export default class PanelDismissal {
    #listening = false;

    constructor(presenter) {
        this.presenter = presenter;
        this.handlePointerDown = event => this.dismissOutside(event);
        this.handleKeyDown = event => this.dismissOnEscape(event);
        this.handleFocusOut = event => this.dismissOnFocusLoss(event);
    }

    get host() {
        return this.presenter.host;
    }

    start() {
        if (this.#listening) return;
        this.#listening = true;
        const document = this.host.ownerDocument;
        document.addEventListener('pointerdown', this.handlePointerDown, true);
        document.addEventListener('keydown', this.handleKeyDown);
        this.host.addEventListener('focusout', this.handleFocusOut);
    }

    stop() {
        if (!this.#listening) return;
        this.#listening = false;
        const document = this.host.ownerDocument;
        document.removeEventListener('pointerdown', this.handlePointerDown, true);
        document.removeEventListener('keydown', this.handleKeyDown);
        this.host.removeEventListener('focusout', this.handleFocusOut);
    }

    dismissOutside(event) {
        if (event.composedPath().includes(this.host)) return;
        this.presenter.hide();
    }

    dismissOnEscape(event) {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        event.preventDefault();
        this.presenter.hide();
        this.presenter.focusTrigger();
    }

    dismissOnFocusLoss(event) {
        const next = event.relatedTarget;
        if (!next || this.host.contains(next)) return;
        this.presenter.hide();
    }
}
