export interface PresenterMixin {
    id: string;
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
    build(): void;
    connected?(): void;
    disconnected?(): void;
    [member: string]: any;
}
