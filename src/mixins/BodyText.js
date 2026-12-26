function visibleText(node) {
    return node.nodeType === Node.COMMENT_NODE ? '' : node.textContent;
}

const BodyText = {
    id: 'BodyText',
    props: ['text'],

    attributeChanged() {},

    get bodyNodes() {
        const managed = this.managedChildNodes;
        const nodes = [...(this.body ?? this.host).childNodes]
            .filter(node => !managed.includes(node));
        if (this.body) return nodes;
        return nodes.filter(node => this.getSlotKey(node) === 'body');
    },

    get text() {
        return this.bodyNodes.map(visibleText).join('').trim();
    },

    set text(value) {
        for (const node of this.bodyNodes) node.remove();
        this.insertBodyText(String(value ?? ''));
        this.changed('text');
    },

    insertBodyText(text) {
        (this.body ?? this.host).append(text);
    },
};

export default BodyText;
