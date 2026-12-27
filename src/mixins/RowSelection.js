import KeySelection, { NONE } from '../core/rowSelection/KeySelection.js';
import { gestureFor, selectionModeFor } from '../core/rowSelection/selectionGestures.js';

function clamp(value, max) {
    return Math.min(max, Math.max(0, value));
}

const RowSelection = {
    id: 'RowSelection',

    init() {
        return { selection: new KeySelection() };
    },

    get mode() {
        return selectionModeFor(this.selectionModes, this.selectionMode);
    },

    get activePosition() {
        return this.state.rows?.positionOf(this.state.selection.active) ?? -1;
    },

    get tabPosition() {
        return Math.max(0, this.activePosition);
    },

    get selection() {
        const rows = this.state.rows;
        if (!rows) return [];
        return rows.displayKeys.filter(key => this.state.selection.has(key));
    },

    get selectedItems() {
        const rows = this.state.rows;
        if (!rows) return [];
        const selection = this.state.selection;
        const isSelected = (item, position) => selection.has(rows.keyAt(position));
        return rows.displayItems.filter(isSelected);
    },

    get activeItem() {
        const position = this.activePosition;
        return position < 0 ? null : this.state.rows.itemAt(position);
    },

    selectOnlyAt(position) {
        const key = this.state.rows.keyAt(position);
        this.state.selection.replace([key], key);
    },

    toggleAt(position) {
        this.state.selection.toggle(this.state.rows.keyAt(position));
    },

    focusAt(position) {
        this.state.selection.focus(this.state.rows.keyAt(position));
    },

    extendTo(position, additive) {
        const { rows, selection } = this.state;
        const anchor = rows.positionOf(selection.anchor);
        const from = anchor < 0 ? position : anchor;
        const keys = [];
        const last = Math.max(from, position);
        for (let index = Math.min(from, position); index <= last; index++)
            keys.push(rows.keyAt(index));
        selection.extend(keys, rows.keyAt(position), additive);
        if (anchor < 0) selection.anchor = selection.active;
    },

    selectAllRows() {
        const { rows, selection } = this.state;
        const keys = [];
        for (let position = 0; position < rows.count; position++)
            keys.push(rows.keyAt(position));
        selection.extend(keys, selection.active, false);
    },

    navigateTo(position, event) {
        if (!this.rowCount) return;
        const target = clamp(position, this.rowCount - 1);
        gestureFor(this.mode.keyboard, event).apply(this, target, event);
    },

    changeSelection(source, change) {
        const before = this.state.selection.clone();
        change();
        if (this.state.selection.equals(before)) return;
        this.updateRowStates();
        this.announceSelection(source);
    },

    announceSelection(source) {
        const { active } = this.state.selection;
        this.emit('ltc-selection-change', {
            selection: this.selection,
            active: active === NONE ? null : active,
            source,
        });
    },

    activeKeyFor(item) {
        const key = item === undefined ? NONE : this.keyOf(item);
        return this.state.rows.has(key) ? key : NONE;
    },

    select(items, { active = items.at(-1), source = 'api' } = {}) {
        const rows = this.state.rows;
        if (!rows) return;
        const keys = items.map(item => this.keyOf(item)).filter(key => rows.has(key));
        const activeKey = this.activeKeyFor(active);
        this.changeSelection(source, () => this.state.selection.replace(keys, activeKey));
        this.state.window.pin(this.tabPosition);
    },

    moveActive(step, { extend = false, source = 'api' } = {}) {
        if (!this.rowCount) return;
        const current = this.activePosition;
        const target = current < 0 ? 0 : current + step;
        const focused = this.rowHasFocus;
        this.changeSelection(source, () => this.navigateTo(target, { shiftKey: extend }));
        this.revealActive(focused);
    },
};

export default RowSelection;
