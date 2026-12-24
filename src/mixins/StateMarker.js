import { writeAttribute } from '../core/shared.js';

const StateMarker = {
    id: 'StateMarker',

    init() {
        this.watch(['checked', 'loading', 'type'], () => this.updateStateMarker());
        return {};
    },

    get stateIcon() {
        if (this.loading)
            return 'spinner';
        if (this.type === 'checkbox')
            return this.checked ? 'check' : 'unchecked';
        if (this.type === 'radio')
            return this.checked ? 'record-circle' : 'circle';
        return null;
    },

    createStateMarker() {
        const stateMarker = this.host.ownerDocument.createElement('ltc-icon');
        stateMarker.setAttribute('library', 'core');
        stateMarker.setAttribute('data-ltc-state', '');
        return stateMarker;
    },

    attachStateMarker() {
        this.state.marker ||= this.createStateMarker();
        this.host.prepend(this.state.marker);
    },

    updateStateMarker() {
        this.attachStateMarker();
        writeAttribute(this.state.marker, 'name', this.stateIcon);
    },
};

export default StateMarker;
