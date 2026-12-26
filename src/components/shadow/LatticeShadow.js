import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Shadow
 * @tag ltc-shadow
 * @description Projects a `<template>` child into an isolated shadow root as an escape
 * hatch when you cannot control global page CSS (such as legacy apps, CMS themes, or
 * embeddable widgets). Lattice automatically injects component styles into the shadow
 * root, and `--ltc-*` theme tokens inherit across the boundary. Prefer CSS `@layer`
 * ordering for apps where you control the stylesheet, since page utilities cannot style
 * inside `ltc-shadow` and outer `<form>` elements do not collect inputs inside it.
 */
export default class LatticeShadow extends LatticeComponent {
    static defaultTagName = 'ltc-shadow';

    constructor() {
        super();
        this.state = {};
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.classList.add(this.constructor.defaultTagName);
        this.build();
    }

    disconnectedCallback() {}

    build() {
        if (this.state.built) return;
        const template = this.querySelector(':scope > template');
        if (template) this.shadowRoot.append(template.content.cloneNode(true));
        this.state.built = true;
    }
}
