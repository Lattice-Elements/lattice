import { getStylesheetUrl } from '../../core/config.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Shadow
 * @tag ltc-shadow
 * @description Shadow hosts project a template child into an isolated shadow root with the Lattice stylesheet applied.
 *
 * @prop {string} stylesheet-url - The stylesheet to apply inside the shadow root. Defaults to the configured stylesheet URL.
 * @prop {boolean} no-stylesheet - Applies no stylesheet inside the shadow root.
 */
export default class LatticeShadow extends LatticeComponent {
    static defaultTagName = 'ltc-shadow';

    constructor() {
        super();
        this.state = {};
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.build();
    }

    disconnectedCallback() {}

    get stylesheetUrl() {
        return this.getAttribute('stylesheet-url') || getStylesheetUrl();
    }

    addStyles() {
        if (this.hasAttribute('no-stylesheet')) return;
        if (!this.stylesheetUrl) {
            throw new Error(
                'A lattice stylesheet URL was not found.\n' +
                'You must call setStylesheetUrl() or use the ' +
                'no-stylesheet attribute with ltc-shadow.'
            );
        }
        const link = this.ownerDocument.createElement('link');
        link.rel = 'stylesheet';
        link.href = this.stylesheetUrl;
        this.shadowRoot.append(link);
    }

    build() {
        if (this.state.built) return;
        const template = this.querySelector(':scope > template');
        this.addStyles();
        if (template) this.shadowRoot.append(template.content.cloneNode(true));
        this.state.built = true;
    }
}
