function visibleText(node) {
    return node.nodeType === Node.COMMENT_NODE ? '' : node.textContent;
}

const BodyText = {
    id: 'BodyText',
    props: ['text'],

    attributeChanged() {},

    get bodyNodes() {
        if (this.body) return [...this.body.childNodes];
        return [...this.host.childNodes]
            .filter(node => this.getSlotKey(node) === 'body');
    },

    get text() {
        return this.bodyNodes.map(visibleText).join('').trim();
    },

    set text(value) {
        for (const node of this.bodyNodes) node.remove();
        const container = this.body ?? this.host;
        container.append(String(value ?? ''));
        this.changed('text');
    },
};

export default BodyText;
