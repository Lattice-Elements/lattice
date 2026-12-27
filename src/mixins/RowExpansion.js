import { NONE } from '../core/rowSelection/KeySelection.js';
import { writeAttribute } from '../core/shared.js';
import { reconcileSelection } from '../core/rowSelection/selectionSurvival.js';
import ExpansionState from '../core/rows/ExpansionState.js';
import TreeRows from '../core/rows/TreeRows.js';

function childItemsOf(item) {
    return item.items;
}

const RowExpansion = {
    id: 'RowExpansion',

    init() {
        return { expansion: new ExpansionState() };
    },

    get direction() {
        return this.host.matches(':dir(rtl)') ? 'rtl' : 'ltr';
    },

    get activeEntry() {
        return this.state.rows?.entryAt(this.tabPosition) ?? null;
    },

    createTreeRows(items, specs = []) {
        const { children = childItemsOf, hasChildren } = this.state.provision;
        const rows = new TreeRows(items, {
            key: item => this.keyOf(item),
            children,
            hasChildren,
            specs,
            onLoad: () => this.childrenLoaded(rows),
            onError: (entry, error) => this.childrenFailed(rows, entry, error),
        });
        return rows;
    },

    childrenLoaded(rows) {
        if (rows === this.state.rows) this.refreshRows();
    },

    childrenFailed(rows, entry, error) {
        if (rows !== this.state.rows) return;
        const collapsed = this.state.expansion.set(entry.key, false);
        this.refreshRows();
        if (collapsed) this.emitExpansion(false, [entry.item], 'api');
        this.emit('ltc-load-error', { item: entry.item, error });
    },

    adoptTreeRows(rows, selectAdded = false) {
        const { selection, expansion, provision, rows: previous } = this.state;
        expansion.beginProvision(provision.expanded);
        rows.flatten(entry => expansion.isOpen(entry));
        expansion.endProvision();
        const before = selection.clone();
        reconcileSelection(selection, previous?.visibleKeys, rows, selectAdded);
        this.state.rows = rows;
        this.retainVisible();
        this.resetWindow();
        if (previous && !selection.equals(before)) this.announceSelection('api');
    },

    refreshRows() {
        const { rows, expansion } = this.state;
        rows.flatten(entry => expansion.isOpen(entry));
        this.retainVisible();
        this.resetWindow();
    },

    retainVisible() {
        const { rows, selection } = this.state;
        const isVisible = key => rows.positionOf(key) >= 0;
        if (selection.active !== NONE && !isVisible(selection.active))
            selection.focus(rows.visibleAncestorOf(selection.active)?.key ?? NONE);
        selection.retain(isVisible);
    },

    renderTreeRow(row, chevron, entry) {
        const expanded = entry.isBranch ? this.isExpandedEntry(entry) : null;
        row.setAttribute('aria-level', String(entry.level));
        row.setAttribute('aria-setsize', String(entry.setSize));
        row.setAttribute('aria-posinset', String(entry.posInSet));
        writeAttribute(row, 'aria-expanded', expanded);
        writeAttribute(row, 'aria-busy', entry.loading ? 'true' : null);
        writeAttribute(chevron, 'name', entry.loading ? 'spinner' : 'chevron-right');
    },

    isExpandedEntry(entry) {
        return entry.isBranch && this.state.expansion.has(entry.key);
    },

    setExpanded(entry, expanded, source) {
        if (!entry?.isBranch) return;
        if (expanded) this.state.rows.childrenOf(entry);
        if (!entry.isBranch) return this.refreshRows();
        if (!this.state.expansion.set(entry.key, expanded)) return;
        this.refreshRows();
        this.emitExpansion(expanded, [entry.item], source);
    },

    toggleExpanded(entry, source) {
        this.setExpanded(entry, !this.state.expansion.has(entry.key), source);
    },

    emitExpansion(expanded, items, source) {
        if (!items.length) return;
        this.emit(expanded ? 'ltc-expand' : 'ltc-collapse', { items, source });
    },

    revealItems(items, source) {
        const rows = this.state.rows;
        if (!rows) return;
        const expanded = [];
        for (const item of items)
            this.expandAncestors(rows.locate(this.keyOf(item)), expanded);
        if (!expanded.length) return;
        this.refreshRows();
        this.emitExpansion(true, expanded, source);
    },

    expandAncestors(entry, expanded) {
        const start = expanded.length;
        const { expansion } = this.state;
        for (let parent = entry?.parent; parent; parent = parent.parent)
            if (expansion.set(parent.key, true)) expanded.splice(start, 0, parent.item);
    },

    expandOrEnter(source) {
        const entry = this.activeEntry;
        if (!entry?.isBranch) return;
        if (!this.isExpandedEntry(entry)) return this.setExpanded(entry, true, source);
        this.focusAt(this.tabPosition + 1);
    },

    collapseOrLeave(source) {
        const entry = this.activeEntry;
        if (!entry) return;
        if (this.isExpandedEntry(entry)) return this.setExpanded(entry, false, source);
        if (entry.parent) this.focusAt(this.state.rows.positionOf(entry.parent.key));
    },

    isExpanded(item) {
        return this.state.expansion.has(this.keyOf(item));
    },

    expand(item) {
        this.changeExpansion(item, true);
    },

    collapse(item) {
        this.changeExpansion(item, false);
    },

    changeExpansion(item, expanded) {
        const entry = this.state.rows?.locate(this.keyOf(item));
        this.changeSelection('api', () => this.setExpanded(entry, expanded, 'api'));
    },

    expandAll() {
        this.changeAllExpansion(true, rows => this.state.expansion.expandAll(rows));
    },

    collapseAll() {
        this.changeAllExpansion(false, rows => this.state.expansion.collapseAll(rows));
    },

    changeAllExpansion(expanded, change) {
        const rows = this.state.rows;
        if (!rows) return;
        this.changeSelection('api', () => {
            const items = change(rows);
            if (items.length) this.refreshRows();
            this.emitExpansion(expanded, items, 'api');
        });
    },
};

export default RowExpansion;
