import { createFacade } from './shared.js';

export default class LatticeComponent extends HTMLElement {
    static present(facade) {
        class C extends LatticeComponent {}
        Object.defineProperties(C.prototype, createFacade(facade))
        return C;
    }

    connectedCallback() {
        if (this.presenter.built) return;
        this.presenter.replay(this.presenter.constructor.properties);
        this.presenter.build();
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue === newValue) return;
        const prop = name.replace(
            /-([a-z])/g,
            (_, letter) => letter.toUpperCase()
        );
        this.presenter[prop] = newValue;
    }
}
