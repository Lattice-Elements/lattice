export default class FixedSizes {
    static matches(options) {
        return typeof options.itemSize === 'number' && options.itemSize > 0;
    }

    count = 0;

    constructor(options) {
        this.size = options.itemSize;
    }

    accepts(options) {
        return options.itemSize === this.size;
    }

    get measured() {
        return true;
    }

    get totalSize() {
        return this.count * this.size;
    }

    sizeOf() {
        return this.size;
    }

    offsetOf(index) {
        return index * this.size;
    }

    indexAt(offset) {
        const index = Math.floor(offset / this.size);
        return Math.min(this.count, Math.max(0, index));
    }

    rangeFor(offset, extent, overscan) {
        const first = this.indexAt(offset);
        const last = this.indexAt(offset + extent) + 1;
        return {
            start: Math.max(0, first - overscan),
            end: Math.min(this.count, last + overscan),
        };
    }

    measure() {
        return false;
    }
}
