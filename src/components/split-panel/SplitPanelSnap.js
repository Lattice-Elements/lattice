import { writeAttribute } from '../../core/shared.js';

const SplitPanelSnap = {
    id: 'SplitPanelSnap',
    props: ['snap'],
    attributes: ['snap'],

    get snap() {
        return this.state.snapFunction ?? this.host.getAttribute('snap') ?? '';
    },

    set snap(value) {
        if (typeof value !== 'function') {
            writeAttribute(this.host, 'snap', value || null);
            return;
        }
        this.host.removeAttribute('snap');
        this.state.snapFunction = value;
        this.changed('snap');
    },

    attributeChanged() {
        this.state.snapFunction = null;
        this.changed('snap');
    },
};

export default SplitPanelSnap;
