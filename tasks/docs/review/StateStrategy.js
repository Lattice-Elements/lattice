class StateStrategy {
    static selector = '';

    static async controls(stage) {
        return stage.locator(this.selector).all();
    }

    constructor(control, index) {
        this.control = control;
        this.index = index;
    }

    get name() {
        return `${this.constructor.label} ${this.index + 1}`;
    }

    async states() {
        return [];
    }

    async reset() {}
}

export default StateStrategy;
