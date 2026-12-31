import { sizesFor } from '../core/virtual/sizeModels.js';
import VirtualWindow from '../core/virtual/VirtualWindow.js';

const DEFAULT_OVERSCAN = 8;

function identity(item) {
    return item;
}

const VirtualRows = {
    id: 'VirtualRows',

    get rowCount() {
        return this.state.rows?.count ?? 0;
    },

    get pageSize() {
        return this.state.window.pageSize;
    },

    get rowHasFocus() {
        const focused = this.host.ownerDocument.activeElement;
        return focused?.parentNode === this.rowContainer;
    },

    attachWindow() {
        this.state.window = new VirtualWindow({
            scroller: this.host,
            container: this.rowContainer,
            createElement: () => this.createRow(),
            createSpacer: () => this.createSpacer(),
            render: (row, position) => this.renderRow(row, position),
            startInset: () => this.rowInset,
        });
        if (this.host.isConnected) this.state.window.connect();
    },

    connected() {
        this.state.window?.connect();
    },

    disconnected() {
        this.state.window?.disconnect();
    },

    provision(provision) {
        this.receive(provision, Infinity);
    },

    virtualize(provision) {
        this.receive(provision, provision.overscan ?? DEFAULT_OVERSCAN);
    },

    receive(provision, overscan) {
        Object.assign(this.state, { provision, overscan });
        if (this.built) this.applyProvision();
    },

    keyOf(item) {
        return (this.state.provision?.key ?? identity)(item);
    },

    resetWindow() {
        this.state.sizes = sizesFor(this.state.provision, this.state.sizes);
        this.state.window.reset({
            count: this.rowCount,
            sizes: this.state.sizes,
            overscan: this.state.overscan,
            pinned: this.tabPosition,
        });
    },

    refresh() {
        const rows = this.state.rows;
        if (!rows) return;
        rows.forgetValues();
        this.state.window.refresh(this.tabPosition);
    },

    updateRowStates() {
        const tabPosition = this.tabPosition;
        this.state.window.forEachRendered((row, position) => {
            this.updateRowState(row, position, tabPosition);
        });
    },

    revealActive(focus) {
        if (!this.rowCount) return;
        const position = this.tabPosition;
        const window = this.state.window;
        window.pin(position);
        window.scrollToIndex(position);
        if (focus) window.elementAt(position)?.focus({ preventScroll: true });
    },

    focus(options) {
        if (!this.rowCount) return;
        const position = this.tabPosition;
        this.state.window.pin(position);
        this.state.window.scrollToIndex(position);
        this.state.window.elementAt(position).focus({ ...options, preventScroll: true });
    },

    rowPositionOf(node) {
        const container = this.rowContainer;
        let row = node;
        while (row && row.parentNode !== container) row = row.parentNode;
        return row ? this.state.window.indexOf(row) : -1;
    },

    itemFor(node) {
        const position = this.rowPositionOf(node);
        return position < 0 ? null : this.state.rows.itemAt(position);
    },
};

export default VirtualRows;
