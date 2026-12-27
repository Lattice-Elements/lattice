import FixedSizes from './FixedSizes.js';

const ESTIMATED_SIZE = 24;

export default class UniformSizes extends FixedSizes {
    static matches() {
        return true;
    }

    #measured = false;

    constructor() {
        super({ itemSize: ESTIMATED_SIZE });
    }

    accepts() {
        return true;
    }

    get measured() {
        return this.#measured;
    }

    measure(element) {
        const size = element.getBoundingClientRect().height;
        if (!size) return false;
        this.#measured = true;
        if (size === this.size) return false;
        this.size = size;
        return true;
    }
}
