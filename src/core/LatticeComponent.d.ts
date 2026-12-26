import type ComponentPresenter from './ComponentPresenter.js';

export default class LatticeComponent extends HTMLElement {
    static defaultTagName: string;
    static dependencies: (typeof LatticeComponent)[];
    static readonly observedAttributes: string[];
    static readonly markerClasses: string[];
    static present(Presenter: typeof ComponentPresenter): typeof LatticeComponent;
    static register(tagName?: string): void;

    readonly presenter: ComponentPresenter;
    on(eventName: string, callback: EventListenerOrEventListenerObject): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(
        name: string,
        oldValue: string | null,
        newValue: string | null
    ): void;
}
