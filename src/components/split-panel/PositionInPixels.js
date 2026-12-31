const PositionInPixels = {
    id: 'PositionInPixels',
    props: ['positionInPixels'],
    attributes: ['position-in-pixels'],

    get positionInPixels() {
        return this.state.pendingPixels ?? this.position * this.size / 100;
    },

    set positionInPixels(value) {
        this.applyPixels(Number(value));
    },

    attributeChanged(value) {
        if (value === null) return;
        this.applyPixels(Number(value));
    },

    rememberPixels() {
        if (!this.primary) return;
        const size = this.size;
        if (!size) return;
        this.state.primaryPixels = this.position * size / 100;
    },

    updateObservation() {
        const needed = this.primary || this.state.pendingPixels != null;
        if (!needed || !this.host.isConnected) {
            this.state.resizeObserver?.disconnect();
            return;
        }
        this.state.resizeObserver ??= new ResizeObserver(() => this.handleResize());
        this.state.resizeObserver.observe(this.host);
    },

    handleResize() {
        if (this.state.pendingPixels != null) return this.applyPendingPixels();
        this.keepPrimaryPixels(this.size);
    },

    applyPendingPixels() {
        const pixels = this.state.pendingPixels;
        if (pixels == null) return;
        this.changePosition(this.state.pendingSource, () => this.applyPixels(pixels));
        this.updateObservation();
    },

    keepPrimaryPixels(size) {
        const pixels = this.state.primaryPixels;
        if (!this.primary || !size || pixels == null) return;
        this.changePosition('resize', () => { this.position = pixels / size * 100; });
        this.state.primaryPixels = pixels;
    },

    applyPixels(pixels) {
        const size = this.host.isConnected ? this.size : 0;
        if (!size) {
            this.state.pendingPixels = pixels;
            this.state.pendingSource = this.state.built ? 'api' : null;
            this.updateObservation();
            return;
        }
        this.state.pendingPixels = null;
        this.position = pixels / size * 100;
    },
};

export default PositionInPixels;
