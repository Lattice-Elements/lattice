import { SCROLL_ALIGNMENTS } from './scrollAlignments.js';

const NO_PIN = -1;
const EMPTY_RANGE = { start: 0, end: 0 };

function contains(range, index) {
    return index >= range.start && index < range.end;
}

function sameRange(a, b) {
    return a.start === b.start && a.end === b.end;
}

export default class VirtualWindow {
    #slots = new Map();
    #indices = new WeakMap();
    #pool = [];
    #range = EMPTY_RANGE;
    #pinned = NO_PIN;
    #pinnedElement = null;
    #observer = null;
    #frame = 0;

    constructor(options) {
        this.scroller = options.scroller;
        this.container = options.container;
        this.createElement = options.createElement;
        this.renderElement = options.render;
        this.startInset = options.startInset;
        this.spacers = [options.createSpacer(), options.createSpacer()];
        this.sizes = null;
        this.count = 0;
        this.overscan = 0;
        this.scroller.addEventListener('scroll', () => this.update(), { passive: true });
    }

    connect() {
        this.#observer ??= new ResizeObserver(() => this.#scheduleResize());
        this.#observer.observe(this.scroller);
    }

    disconnect() {
        this.#observer?.disconnect();
        cancelAnimationFrame(this.#frame);
        this.#frame = 0;
    }

    reset({ count, sizes, overscan, pinned = NO_PIN }) {
        sizes.count = count;
        Object.assign(this, { count, sizes, overscan });
        this.refresh(pinned);
    }

    clear() {
        for (const element of this.#slots.values()) element.remove();
        this.#slots = new Map();
        this.#pool = [];
        this.#pinnedElement = null;
        this.#range = EMPTY_RANGE;
    }

    refresh(pinned = this.#pinned) {
        this.#pinned = pinned;
        this.#layout(this.#visibleRange(), true);
    }

    update() {
        const range = this.#visibleRange();
        if (sameRange(range, this.#range)) return;
        this.#layout(range, false);
    }

    pin(index) {
        if (index === this.#pinned) return;
        this.#pinned = index;
        this.#pinnedElement = this.#slots.get(index) ?? null;
        this.#layout(this.#visibleRange(), false);
    }

    elementAt(index) {
        return this.#slots.get(index) ?? null;
    }

    indexOf(element) {
        const index = this.#indices.get(element) ?? NO_PIN;
        return this.#slots.get(index) === element ? index : NO_PIN;
    }

    forEachRendered(callback) {
        for (const [index, element] of this.#slots) callback(element, index);
    }

    get pageSize() {
        const view = this.#view();
        const first = this.sizes.indexAt(view.start);
        return Math.max(1, this.sizes.indexAt(view.end) - first - 1);
    }

    scrollToIndex(index, align = 'nearest') {
        const offset = this.#containerOffset();
        const start = offset + this.sizes.offsetOf(index);
        const item = { start, end: start + this.sizes.sizeOf(index) };
        const view = this.#view();
        const target = SCROLL_ALIGNMENTS[align](item, view);
        this.scroller.scrollTop = target - this.startInset();
        this.update();
    }

    #scheduleResize() {
        if (this.#frame) return;
        this.#frame = requestAnimationFrame(() => {
            this.#frame = 0;
            this.#resize();
        });
    }

    #resize() {
        if (!this.sizes) return;
        const [element] = this.#slots.values();
        if (element && this.sizes.measure(element)) return this.refresh();
        this.update();
    }

    #view() {
        const inset = this.startInset();
        const start = this.scroller.scrollTop + inset;
        const size = this.scroller.clientHeight - inset;
        return { start, end: start + size, size };
    }

    #containerOffset() {
        const scroller = this.scroller.getBoundingClientRect().top;
        const container = this.container.getBoundingClientRect().top;
        return container - scroller - this.scroller.clientTop + this.scroller.scrollTop;
    }

    #visibleRange() {
        if (!this.sizes || !this.count) return EMPTY_RANGE;
        const offset = this.scroller.scrollTop - this.#containerOffset();
        return this.sizes.rangeFor(offset, this.scroller.clientHeight, this.overscan);
    }

    #validPin() {
        return this.#pinned >= 0 && this.#pinned < this.count ? this.#pinned : NO_PIN;
    }

    #layout(range, rerender) {
        if (!this.sizes) return;
        const pinned = this.#validPin();
        const slots = this.#keptSlots(range, pinned);
        this.#recycleUnused(slots);
        this.#fill(slots, range, pinned, rerender);
        this.#slots = slots;
        this.#range = range;
        this.#pinnedElement = slots.get(pinned) ?? null;
        this.#place(range, pinned);
        this.#measureFirst(range);
    }

    #keptSlots(range, pinned) {
        const slots = new Map();
        const pinnedElement = pinned === NO_PIN ? null : this.#pinnedElement;
        if (pinnedElement) slots.set(pinned, pinnedElement);
        for (const [index, element] of this.#slots) {
            if (element === pinnedElement || slots.has(index)) continue;
            if (contains(range, index)) slots.set(index, element);
        }
        return slots;
    }

    #recycleUnused(slots) {
        const used = new Set(slots.values());
        for (const element of this.#slots.values()) {
            if (used.has(element)) continue;
            element.remove();
            this.#pool.push(element);
        }
    }

    #fill(slots, range, pinned, rerender) {
        for (let index = range.start; index < range.end; index++)
            this.#fillSlot(slots, index, rerender);
        if (pinned !== NO_PIN && !contains(range, pinned))
            this.#fillSlot(slots, pinned, rerender);
    }

    #fillSlot(slots, index, rerender) {
        const existing = slots.get(index);
        if (existing && !rerender) return;
        const element = existing ?? this.#pool.pop() ?? this.createElement();
        slots.set(index, element);
        this.#indices.set(element, index);
        this.renderElement(element, index);
    }

    #place(range, pinned) {
        const [lead, trail] = this.spacers;
        const before = pinned !== NO_PIN && pinned < range.start;
        const after = pinned !== NO_PIN && pinned >= range.end;
        const pinnedSize = pinned === NO_PIN ? 0 : this.sizes.sizeOf(pinned);
        const trailing = this.sizes.totalSize - this.sizes.offsetOf(range.end);
        this.#sizeSpacer(lead, this.sizes.offsetOf(range.start) - before * pinnedSize);
        this.#sizeSpacer(trail, trailing - after * pinnedSize);
        const rows = [];
        for (let index = range.start; index < range.end; index++)
            rows.push(this.#slots.get(index));
        const pinnedRow = this.#slots.get(pinned);
        if (before) rows.unshift(pinnedRow);
        if (after) rows.push(pinnedRow);
        this.#arrange([lead, ...rows, trail]);
    }

    #sizeSpacer(spacer, size) {
        spacer.style.height = `${Math.max(0, size)}px`;
    }

    #arrange(nodes) {
        const pinned = this.#pinnedElement;
        const anchor = pinned?.parentNode === this.container ? pinned : null;
        let cursor = this.container.firstChild;
        for (const node of nodes) {
            if (node === anchor || node === cursor) {
                cursor = node.nextSibling;
                continue;
            }
            this.container.insertBefore(node, cursor);
        }
    }

    #measureFirst(range) {
        if (this.sizes.measured || range.end === range.start) return;
        const element = this.#slots.get(range.start);
        if (this.sizes.measure(element)) this.#layout(this.#visibleRange(), false);
    }
}
