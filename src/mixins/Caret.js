const Caret = {
    id: 'Caret',
    props: ['caret'],

    init() {
        return { caretOn: false };
    },

    get caret() {
        return this.state.caretOn;
    },

    set caret(value) {
        value = Boolean(value) || value === '';
        if (this.state.caretOn === value) return;
        this.state.caretOn = value;
        this.sync('Caret');
    },

    createCaret() {
        const caret = this.root.ownerDocument.createElement('span');
        caret.className = 'ltc-caret';
        caret.textContent = '▾';
        caret.setAttribute('aria-hidden', 'true');
        return caret;
    },

    attachCaret() {
        this.state.caret ||= this.createCaret();
        this.control.append(this.state.caret);
    },

    sync() {
        if (!this.state.built) return;
        const caretOn = this.state.caretOn;
        if (caretOn && !this.state.caret?.isConnected)
            this.attachCaret();
        if (!caretOn && this.state.caret?.isConnected)
            this.state.caret.remove();
    }
};

export default Caret;
