import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Shadow
 * @tag ltc-shadow
 * @description Projects a `<template>` child into an isolated shadow root as an escape
 * hatch when you cannot control global page CSS. Lattice injects component styles
 * automatically and `--ltc-*` theme tokens inherit across the boundary.
 * @usage Use `ltc-shadow` only in environments like legacy apps, CMS themes, or
 * embeddable widgets where you cannot control global styles. Prefer CSS `@layer`
 * ordering when you control the stylesheet, since page utilities cannot style inside
 * `ltc-shadow` and outer `<form>` elements do not collect inputs inside it.
 * @accessibility Projects template content into an open shadow root so assistive
 * technology traverses it normally. Keep ID-based ARIA relationships (`aria-labelledby`,
 * `aria-describedby`, `aria-controls`) within the same shadow root.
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
