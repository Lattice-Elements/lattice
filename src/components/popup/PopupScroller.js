import HoverScroller from '../../core/HoverScroller.js';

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

    constructor(body, popup) {
        this.body = body;
        this.scroller = new HoverScroller(body, 'top');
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
        this.scroller.bind(button, () => DIRECTIONS[direction], () => !button.hidden);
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

    stop() {
        this.scroller.stop();
    }

    forwardWheel(event) {
        event.preventDefault();
        const scale = WHEEL_SCALES[event.deltaMode] ?? WHEEL_SCALES[0];
        this.body.scrollTop += event.deltaY * scale(this.body);
    }
}
