import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Shadow
 * @tag ltc-shadow
 * @description Shadow hosts project a template child into an isolated shadow root.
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
