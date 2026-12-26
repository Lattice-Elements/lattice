export default class DividerDrag {
    #pointerId = null;

    constructor(presenter, divider) {
        this.presenter = presenter;
        divider.addEventListener('pointerdown', event => this.start(event));
        divider.addEventListener('pointermove', event => this.move(event));
        divider.addEventListener('pointerup', event => this.end(event));
        divider.addEventListener('pointercancel', event => this.end(event));
        divider.addEventListener('lostpointercapture', event => this.end(event));
    }

    start(event) {
        if (this.presenter.disabled || event.button !== 0) return;
        event.preventDefault();
        this.#pointerId = event.pointerId;
        this.capture(event.currentTarget, event.pointerId);
    }

    capture(target, pointerId) {
        try {
            target.setPointerCapture(pointerId);
        } catch (error) {
            if (error?.name !== 'NotFoundError') throw error;
        }
    }

    move(event) {
        if (event.pointerId !== this.#pointerId) return;
        this.presenter.dragTo(event.clientX, event.clientY);
    }

    end(event) {
        if (event.pointerId !== this.#pointerId) return;
        this.#pointerId = null;
    }
}
