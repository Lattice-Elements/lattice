import type ComponentPresenter from './ComponentPresenter.js';

export default class Part {
    static key: string;
    static selector: string;
    static container(presenter: ComponentPresenter): Element;
    static create(presenter: ComponentPresenter): Element;
    static bind(presenter: ComponentPresenter, node: Element): void;
    static attach(presenter: ComponentPresenter, node: Element): void;
    static find(presenter: ComponentPresenter): Element | null;
    static adopt(presenter: ComponentPresenter): void;
    static resolve(presenter: ComponentPresenter): Element;
    static place(presenter: ComponentPresenter): void;
    static remove(presenter: ComponentPresenter): void;
}
