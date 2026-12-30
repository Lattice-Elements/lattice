import type Part from './Part.js';

export interface PresenterMixin {
    id: string;
    parts?: Record<string, typeof Part>;
    props?: string[];
    getters?: string[];
    methods?: string[];
    attributes?: string[];
    reflectedProps?: string[];
    init?(host: HTMLElement): object | void;
    afterBuild?(): void;
    attributeChanged?(value: string | null): void;
    [member: string]: any;
}

export default class ComponentPresenter {
    static marker?: string;
    static styles?: string | string[];
    static readonly properties: string[];
    static readonly methods?: string[];
    static readonly getters?: string[];
    static readonly parts: Record<string, typeof Part>;
    static controlSelector: string;
    static controlHoldsContent: boolean;
    static with(...mixins: PresenterMixin[]): typeof ComponentPresenter;
    static proxy(...methods: string[]): typeof ComponentPresenter;

    constructor(host: HTMLElement, initial?: object);
    readonly host: HTMLElement;
    readonly state: Record<string, any>;
    readonly built: boolean;
    readonly slots: Record<string, ((this: this) => HTMLElement) | null>;
    readonly managedChildNodes: (Node | null | undefined)[];
    watch(keys: string | string[], callback: () => void): void;
    changed(key: string): void;
    emit<Detail = null>(
        type: string,
        detail?: Detail,
        options?: { cancelable?: boolean }
    ): CustomEvent<Detail>;
    appendToHost(...nodes: (Node | string)[]): void;
    attach(key: string, ...nodes: Node[]): void;
    createBodySlot(tagName?: string): HTMLElement;
    part(key: string): Element;
    placePart(key: string): void;
    removePart(key: string): void;
    togglePart(key: string, present: boolean): void;
    findAuthoredControl(): Element | null;
    adoptAuthoredControl(): void;
    transferControl(provisional: Element, authored: Element): void;
    build(): void;
    connected?(): void;
    disconnected?(): void;
    [member: string]: any;
}
