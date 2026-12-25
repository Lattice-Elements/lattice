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
};

export default PositionInPixels;
