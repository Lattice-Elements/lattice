const SCROLL_SPEED = 0.5;
const DIRECTIONS = { up: -1, down: 1 };
const WHEEL_SCALES = [
    () => 1,
    () => 16,
    body => body.clientHeight,
];

export default class PopupScroller {
    static overflows(body) {
        return body.scrollHeight - body.clientHeight > 1;
    }

    #frame = 0;

    constructor(body, popup) {
        this.body = body;
        this.buttons = {
            up: this.createButton('up'),
            down: this.createButton('down'),
        };
        popup.append(this.buttons.up, this.buttons.down);
        body.addEventListener('scroll', () => this.update(), { passive: true });
    }

    createButton(direction) {
        const button = this.body.ownerDocument.createElement('div');
        button.setAttribute('data-scroll', direction);
        button.setAttribute('aria-hidden', 'true');
        button.hidden = true;
        button.addEventListener('pointerenter', () => this.scroll(direction));
        button.addEventListener('pointerleave', () => this.stop());
        const forwardWheel = event => this.forwardWheel(event);
        button.addEventListener('wheel', forwardWheel, { passive: false });
        return button;
    }

    get canScrollUp() {
        return this.body.scrollTop > 0;
    }

    get canScrollDown() {
        const { scrollHeight, clientHeight, scrollTop } = this.body;
        return scrollHeight - clientHeight - scrollTop > 1;
    }

    update() {
        this.buttons.up.hidden = !this.canScrollUp;
        this.buttons.down.hidden = !this.canScrollDown;
    }

    scroll(direction) {
        this.stop();
        let previous = performance.now();
        const step = now => {
            const distance = SCROLL_SPEED * (now - previous);
            this.body.scrollTop += DIRECTIONS[direction] * distance;
            previous = now;
            if (this.buttons[direction].hidden) return;
            this.#frame = requestAnimationFrame(step);
        };
        this.#frame = requestAnimationFrame(step);
    }

    stop() {
        cancelAnimationFrame(this.#frame);
    }

    forwardWheel(event) {
        event.preventDefault();
        const scale = WHEEL_SCALES[event.deltaMode] ?? WHEEL_SCALES[0];
        this.body.scrollTop += event.deltaY * scale(this.body);
    }
}
