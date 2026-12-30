export default class Part {
    static key = '';
    static selector = '';

    static container(presenter) {
        return presenter.host;
    }

    static create() {
        throw new Error(`Lattice: ${this.name} must implement create()`);
    }

    static bind() {}

    static attach(presenter, node) {
        this.container(presenter).append(node);
    }

    static find(presenter) {
        return this.container(presenter).querySelector(this.selector);
    }

    static adopt(presenter) {
        const node = this.find(presenter);
        if (!node) return;
        this.bind(presenter, node);
        presenter.state[this.key] = node;
    }

    static resolve(presenter) {
        const existing = presenter.state[this.key];
        if (existing) return existing;
        const node = this.create(presenter);
        this.bind(presenter, node);
        presenter.state[this.key] = node;
        return node;
    }

    static place(presenter) {
        const node = this.resolve(presenter);
        if (node.parentNode !== this.container(presenter)) this.attach(presenter, node);
    }

    static remove(presenter) {
        presenter.state[this.key]?.remove();
    }
}
