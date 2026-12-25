import { trackLocalized, translate } from '../core/localization.js';

const Localized = {
    id: 'Localized',

    afterBuild() {
        trackLocalized(this.host.constructor.defaultTagName);
        this.applyTerms();
    },

    term(key, ...args) {
        return translate(this.host, key, ...args);
    },

    localize(node, key, attribute = 'aria-label') {
        this.state.terms ||= new Map();
        this.state.terms.set(node, { key, attribute });
        node.setAttribute(attribute, this.term(key));
    },

    applyTerms() {
        for (const [node, { key, attribute }] of this.state.terms ?? [])
            node.setAttribute(attribute, this.term(key));
    },
};

export default Localized;
