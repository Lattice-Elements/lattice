const SCROLL_SPEED = 0.5;

export default class HoverScroller {
    #frame = 0;

    constructor(element, axis) {
        this.element = element;
        this.axis = axis;
    }

    bind(button, direction, canScroll) {
        button.addEventListener('pointerenter', () => this.start(direction, canScroll));
        button.addEventListener('pointerleave', () => this.stop());
    }

    start(direction, canScroll) {
        this.stop();
        let previous = performance.now();
        const step = now => {
            const distance = direction() * SCROLL_SPEED * (now - previous);
            this.element.scrollBy({ [this.axis]: distance, behavior: 'instant' });
            previous = now;
            if (!canScroll()) return;
            this.#frame = requestAnimationFrame(step);
        };
        this.#frame = requestAnimationFrame(step);
    }

    stop() {
        cancelAnimationFrame(this.#frame);
    }
}
