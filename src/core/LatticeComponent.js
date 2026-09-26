import { createFacade } from './shared.js';

export default class LatticeComponent extends HTMLElement {
    static present(Presenter) {
        class Component extends this {
            static get observedAttributes() {
                return Presenter.properties;
            }

            constructor() {
                super();
                this.presenter = new Presenter(this);
            }
        }

        Object.defineProperties(Component.prototype, createFacade(Presenter));
        return Component;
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
