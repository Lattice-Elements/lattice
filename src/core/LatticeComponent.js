import { createFacade } from './shared.js';
import { registerStyles } from './componentStyleManager.js';
import { queueBuild } from './queueBuild.js';

function collectChainValues(ctor, key, stopAt) {
    const values = [];
    for (
        let current = ctor;
        current && current !== stopAt;
        current = Object.getPrototypeOf(current)
    ) {
        if (!Object.hasOwn(current, key)) continue;
        const value = current[key];
        if (value) values.push(value);
    }
    return values.reverse();
}

export default class LatticeComponent extends HTMLElement {
    static dependencies = [];
    static propertyOrder = new Map();
    static attributeProperties = new Map();
    static reflectedProperties = new Set();

    static present(Presenter) {
        const propertyOrder = new Map(
            Presenter.properties.map((name, index) => [name, index])
        );
        const attributeProperties = Presenter.attributeProperties;
        const reflectedProperties = new Set(Presenter.reflectedProperties);

        class Component extends LatticeComponent {
            static Presenter = Presenter;
            static propertyOrder = propertyOrder;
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

    static get markerClasses() {
        const markers = new Set([
            ...collectChainValues(this.Presenter, 'marker', Function.prototype),
            ...collectChainValues(this, 'defaultTagName', LatticeComponent),
        ]);
        const list = [...markers];
        Object.defineProperty(this, 'markerClasses', { value: list });
        return list;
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
        this.classList.add(...this.constructor.markerClasses);
        if (!this.presenter) return;
        if (!this.presenter.built) {
            this.presenter.adoptAuthoredControl();
            this.presenter.replay(this.constructor.propertyOrder);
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

