const MIN_WIDTH = 40;
const HANDLE_SELECTOR = '[data-resize-handle]';
const END_EVENTS = ['pointerup', 'pointercancel', 'lostpointercapture'];

function capture(target, pointerId) {
    try {
        target.setPointerCapture(pointerId);
    } catch (error) {
        if (error?.name !== 'NotFoundError') throw error;
    }
}

export default class ColumnResizer {
    #drag = null;

    constructor(table, host) {
        this.table = table;
        host.addEventListener('pointerdown', event => this.start(event));
        host.addEventListener('pointermove', event => this.move(event));
        for (const type of END_EVENTS)
            host.addEventListener(type, event => this.end(event));
    }

    start(event) {
        const handle = event.target.closest?.(HANDLE_SELECTOR);
        const cell = handle ? this.table.headerCellOf(handle) : null;
        if (!cell || event.button !== 0) return;
        event.preventDefault();
        const startWidth = cell.offsetWidth;
        this.#drag = {
            pointerId: event.pointerId,
            cell,
            col: this.table.colFor(cell),
            startX: event.clientX,
            startWidth,
            width: startWidth,
            sign: cell.matches(':dir(rtl)') ? -1 : 1,
        };
        capture(handle, event.pointerId);
    }

    move(event) {
        const drag = this.#drag;
        if (drag?.pointerId !== event.pointerId) return;
        const distance = drag.sign * (event.clientX - drag.startX);
        drag.width = Math.max(MIN_WIDTH, Math.round(drag.startWidth + distance));
        drag.col.style.width = `${drag.width}px`;
    }

    end(event) {
        const drag = this.#drag;
        if (drag?.pointerId !== event.pointerId) return;
        this.#drag = null;
        if (drag.width === drag.startWidth) return;
        this.table.finishResize(drag.cell.getAttribute('data-column'), drag.width);
    }
}
