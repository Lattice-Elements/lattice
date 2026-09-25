const StateMarker = {
    id: 'StateMarker',

    init() {
        this.watch(['checked', 'loading', 'type'], () => this.updateStateMarker());
        return {};
    },

    get stateIcon() {
        if (this.state.loading)
            return 'spinner';
        if (this.state.type === 'checkbox')
            return this.state.checked ? 'check' : 'unchecked';
        if (this.state.type === 'radio')
            return this.state.checked ? 'record-circle' : 'circle';
    },

    createStateMarker() {
        const stateMarker = this.root.ownerDocument.createElement('ltc-icon');
        stateMarker.setAttribute('library', 'core');
        stateMarker.setAttribute('data-ltc-state', '');
        return stateMarker;
    },

    attachStateMarker() {
        this.state.marker ||= this.createStateMarker();
        if (!this.state.marker.isConnected)
            this.root.append(this.state.marker);
    },

    updateStateMarker() {
        this.attachStateMarker();
        this.state.marker.setAttribute('name', this.stateIcon);
    },
};

export default StateMarker;
