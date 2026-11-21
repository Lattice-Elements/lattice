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
        this.state.marker.setAttribute('name', this.stateIcon);
    },
};

export default StateMarker;
