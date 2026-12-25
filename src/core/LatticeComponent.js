import { createFacade } from './shared.js';
import { registerStyles } from './componentStyleManager.js';
import { queueBuild } from './queueBuild.js';

export default class LatticeComponent extends HTMLElement {
    static dependencies = [];
    static properties = [];
    static attributeProperties = new Map();
    static reflectedProperties = new Set();

    static present(Presenter) {
        const properties = Presenter.properties;
        const attributeProperties = Presenter.attributeProperties;
        const reflectedProperties = new Set(Presenter.reflectedProperties);

        class Component extends LatticeComponent {
            static Presenter = Presenter;
            static properties = properties;
            static attributeProperties = attributeProperties;
            static reflectedProperties = reflectedProperties;

            static get observedAttributes() {
                return [...attributeProperties.keys()];
            }

            constructor() {
                super();
                this.presenter = new Presenter(this);
            }
        }

        Object.defineProperties(Component.prototype, createFacade(Presenter));
        return Component;
    }

    static register(tagName) {
        tagName ||= this.defaultTagName;
        if (!tagName || typeof tagName !== 'string')
            throw new Error('tagName must be a non-empty string.');
        const ExistingComponent = customElements.get(tagName);
        if (ExistingComponent === this) return;
        if (ExistingComponent)
            throw new Error(`A different ${tagName} component is already registered.`);
        customElements.define(tagName, this);
    }

    #eventHandlers = [];

    connectedCallback() {
        if (!this.isConnected) return;
        registerStyles(this);
        this.classList.add(this.constructor.defaultTagName);
        if (!this.presenter) return;
        if (!this.presenter.built) {
            this.presenter.replay(this.constructor.properties);
            queueBuild(this.presenter);
        }
        this.presenter.connected?.();
    }

    disconnectedCallback() {
        for (const { eventName, callback } of this.#eventHandlers)
            this.removeEventListener(eventName, callback);
        this.presenter?.disconnected?.();
    }

    on(eventName, callback) {
        this.addEventListener(eventName, callback);
        this.#eventHandlers.push({ eventName, callback });
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue === newValue) return;
        if (!this.presenter) return;
        const prop = this.constructor.attributeProperties.get(name);
        if (this.constructor.reflectedProperties.has(prop)) {
            this.presenter.changed(prop);
            return;
        }
        this.presenter.attributeChanged(prop, newValue);
    }
}

