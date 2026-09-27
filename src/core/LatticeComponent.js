import { createFacade } from './shared.js';

export default class LatticeComponent extends HTMLElement {
    static present(Presenter) {
        class Component extends this {
            static get observedAttributes() {
                return Presenter.properties.map(prop => prop.replace(
                    /[A-Z]/g,
                    letter => `-${letter.toLowerCase()}`
                ));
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
        if (!this.presenter.built) {
            this.presenter.replay(this.presenter.constructor.properties);
            this.presenter.build();
        }
        this.presenter.connected?.();
    }

    disconnectedCallback() {
        this.presenter.disconnected?.();
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue === newValue) return;
        if (!this.presenter) return;
        const prop = name.replace(
            /-([a-z])/g,
            (_, letter) => letter.toUpperCase()
        );
        if (this.presenter.constructor.reflectedProperties.includes(prop)) {
            this.presenter.changed(prop);
            return;
        }
        this.presenter.attributeChanged(prop, newValue);
    }
}

