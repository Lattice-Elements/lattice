import ComponentPresenter from '../../core/ComponentPresenter.js';
import { resolveItems } from '../../core/provision.js';
import { writeAttribute } from '../../core/shared.js';
import { sizesFor } from '../../core/virtual/sizeModels.js';
import VirtualWindow from '../../core/virtual/VirtualWindow.js';
import {
    AriaLabel, Columns, SelectAdded, SelectionMode, Sort,
} from '../../mixins/properties.js';
import ColumnResizer from './ColumnResizer.js';
import { dataTableKeyAction } from './dataTableKeyboard.js';
import RowSelection from './RowSelection.js';
import { gestureFor } from './selectionModes.js';
import { reconcileSelection } from './selectionSurvival.js';
import { nextSort } from './sortGestures.js';
import { renderHeader, renderSortState } from './tableHeader.js';
import TableColumn from './TableColumn.js';
import TableRows, { sortSpecs } from './TableRows.js';
import styles from './dataTable.css';

const DEFAULT_OVERSCAN = 8;
const HEADER_ROWS = 1;
const NO_POINTER_EVENT = {};

function identity(item) {
    return item;
}

function createTable(document) {
    const table = document.createElement('table');
    table.setAttribute('role', 'grid');
    const colgroup = document.createElement('colgroup');
    table.append(colgroup);
    const headerRow = table.createTHead().insertRow();
    headerRow.setAttribute('aria-rowindex', '1');
    return { table, colgroup, headerRow, body: table.createTBody() };
}

export default class DataTablePresenter extends ComponentPresenter.with(
    AriaLabel,
    Columns,
    RowSelection,
    SelectAdded,
    SelectionMode,
    Sort
) {
    static marker = 'ltc-data-table';
    static styles = styles;

    static get methods() {
        return [
            'provision', 'virtualize', 'select', 'moveActive', 'scrollToItem', 'itemFor',
            'focus',
        ];
    }

    static get getters() {
        return ['items', 'selection', 'selectedItems', 'activeItem'];
    }

    constructor(host) {
        super(host);
        Object.assign(this.state, createTable(host.ownerDocument));
        this.control = this.state.table;
        this.state.columns = [];
        this.state.widths = new Map();
        this.state.resizer = new ColumnResizer(this, host);
        this.watch('columns', () => this.applyColumns());
        this.watch('sort', () => this.applySort());
        this.watch('selectionMode', () => this.updateSelectionMode());
        host.addEventListener('click', event => this.handleClick(event));
        host.addEventListener('keydown', event => this.handleKeyDown(event));
        host.addEventListener('contextmenu', event => this.handleContextMenu(event));
    }

    get slots() {
        return { footer: null };
    }

    get managedChildNodes() {
        return [this.state.table];
    }

    get rowCount() {
        return this.state.rows?.count ?? 0;
    }

    get pageSize() {
        return this.state.window.pageSize;
    }

    get items() {
        return this.state.rows?.displayItems ?? [];
    }

    get sortSpecs() {
        return sortSpecs(this.sort, this.state.columns);
    }

    get rowHasFocus() {
        const focused = this.host.ownerDocument.activeElement;
        return focused?.parentNode === this.state.body;
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.prepend(this.state.table);
        this.state.window = this.createWindow();
        if (this.host.isConnected) this.state.window.connect();
        this.applyColumns();
        this.updateSelectionMode();
        if (this.state.provision) this.applyProvision();
    }

    connected() {
        this.state.window?.connect();
    }

    disconnected() {
        this.state.window?.disconnect();
    }

    createWindow() {
        const { body, table } = this.state;
        return new VirtualWindow({
            scroller: this.host,
            container: body,
            createElement: () => this.createRow(),
            createSpacer: () => this.createSpacer(),
            render: (row, position) => this.renderRow(row, position),
            startInset: () => table.tHead.offsetHeight,
        });
    }

    createRow() {
        const row = this.host.ownerDocument.createElement('tr');
        row.tabIndex = -1;
        for (let index = 0; index < this.state.columns.length; index++) row.insertCell();
        return row;
    }

    createSpacer() {
        const spacer = this.host.ownerDocument.createElement('tr');
        spacer.setAttribute('aria-hidden', 'true');
        spacer.setAttribute('data-spacer', '');
        spacer.insertCell();
        return spacer;
    }

    renderRow(row, position) {
        const { rows, columns } = this.state;
        const index = rows.order[position];
        const item = rows.items[index];
        for (let cell = 0; cell < columns.length; cell++) {
            const column = columns[cell];
            column.renderCell(row.cells[cell], item, rows.valueAt(column, index));
        }
        row.setAttribute('aria-rowindex', String(position + HEADER_ROWS + 1));
        this.updateRowState(row, position, this.tabPosition);
        this.state.provision.render?.(row, item);
    }

    updateRowState(row, position, tabPosition) {
        const { rows, selection } = this.state;
        const key = rows.keyAt(position);
        const selected = this.selectionMode === 'none' ? null : selection.has(key);
        writeAttribute(row, 'aria-selected', selected);
        writeAttribute(row, 'data-active', key === selection.active ? '' : null);
        row.tabIndex = position === tabPosition ? 0 : -1;
    }

    updateRowStates() {
        const tabPosition = this.tabPosition;
        this.state.window.forEachRendered((row, position) => {
            this.updateRowState(row, position, tabPosition);
        });
    }

    provision(provision) {
        this.receive(provision, Infinity);
    }

    virtualize(provision) {
        this.receive(provision, provision.overscan ?? DEFAULT_OVERSCAN);
    }

    receive(provision, overscan) {
        Object.assign(this.state, { provision, overscan });
        if (this.built) this.applyProvision();
    }

    keyOf(item) {
        return (this.state.provision?.key ?? identity)(item);
    }

    applyProvision() {
        const { provision, selection, rows: previous } = this.state;
        const items = resolveItems(provision.items);
        const rows = new TableRows(items, provision.key ?? identity);
        rows.sort(this.sortSpecs);
        const before = selection.clone();
        reconcileSelection(selection, previous?.displayKeys, rows, this.selectAdded);
        this.state.rows = rows;
        this.state.sizes = sizesFor(provision, this.state.sizes);
        this.state.window.reset({
            count: rows.count,
            sizes: this.state.sizes,
            overscan: this.state.overscan,
            pinned: this.tabPosition,
        });
        writeAttribute(this.state.table, 'aria-rowcount', rows.count + HEADER_ROWS);
        if (previous && !selection.equals(before)) this.announceSelection('api');
    }

    applyColumns() {
        if (!this.built) return;
        const focused = this.rowHasFocus;
        this.state.columns = this.columns.map(definition => new TableColumn(definition));
        renderHeader(this.state, this.state.columns, this.state.widths);
        renderSortState(this.state.headerRow, this.sortSpecs);
        this.state.window.clear();
        this.resortRows();
        if (focused) this.focus({ preventScroll: true });
    }

    applySort() {
        if (!this.built) return;
        renderSortState(this.state.headerRow, this.sortSpecs);
        this.resortRows();
        const source = this.state.sortSource ?? 'api';
        this.state.sortSource = null;
        this.emit('ltc-sort-change', { sort: this.sort, source });
    }

    resortRows() {
        const rows = this.state.rows;
        if (!rows) return;
        rows.sort(this.sortSpecs);
        this.state.window.refresh(this.tabPosition);
    }

    updateSelectionMode() {
        if (!this.built) return;
        const multiple = this.selectionMode === 'multiple';
        const multiselectable = multiple ? 'true' : null;
        writeAttribute(this.state.table, 'aria-multiselectable', multiselectable);
        if (this.state.rows) this.updateRowStates();
    }

    revealActive(focus) {
        if (!this.rowCount) return;
        const position = this.tabPosition;
        const window = this.state.window;
        window.pin(position);
        window.scrollToIndex(position);
        if (focus) window.elementAt(position)?.focus({ preventScroll: true });
    }

    focus(options) {
        if (!this.rowCount) return;
        const position = this.tabPosition;
        this.state.window.pin(position);
        this.state.window.scrollToIndex(position);
        this.state.window.elementAt(position).focus(options);
    }

    scrollToItem(item, { align = 'nearest' } = {}) {
        const position = this.state.rows?.positionOf(this.keyOf(item)) ?? -1;
        if (position < 0) return;
        this.state.window.scrollToIndex(position, align);
    }

    itemFor(node) {
        const position = this.rowPositionOf(node);
        return position < 0 ? null : this.state.rows.itemAt(position);
    }

    rowPositionOf(node) {
        const row = node?.closest?.('tr');
        if (!row || row.parentNode !== this.state.body) return -1;
        return this.state.window.indexOf(row);
    }

    headerCellOf(node) {
        const cell = node.closest('th');
        return cell?.parentNode === this.state.headerRow ? cell : null;
    }

    colFor(cell) {
        return this.state.colgroup.children[cell.cellIndex];
    }

    finishResize(column, width) {
        this.state.widths.set(column, width);
        this.emit('ltc-column-resize', { column, width });
    }

    sortBy(cell, event) {
        this.state.sortSource = event.detail === 0 ? 'keyboard' : 'pointer';
        this.sort = nextSort(this.sort, cell.getAttribute('data-column'), event);
    }

    handleClick(event) {
        const button = event.target.closest?.('button');
        const cell = button ? this.headerCellOf(button) : null;
        if (cell) return this.sortBy(cell, event);
        const position = this.rowPositionOf(event.target);
        if (position < 0) return;
        const gesture = gestureFor(this.mode.pointer, event);
        this.changeSelection('pointer', () => gesture.apply(this, position, event));
        this.revealActive(true);
    }

    handleKeyDown(event) {
        if (event.target.parentNode !== this.state.body || !this.rowCount) return;
        const action = dataTableKeyAction(event);
        if (!action) return;
        event.preventDefault();
        this.changeSelection('keyboard', () => action(this, event));
        this.revealActive(true);
    }

    isSelectedAt(position) {
        return this.state.selection.has(this.state.rows.keyAt(position));
    }

    handleContextMenu(event) {
        const position = this.rowPositionOf(event.target);
        if (position < 0 || this.isSelectedAt(position)) return;
        const gesture = gestureFor(this.mode.pointer, NO_POINTER_EVENT);
        this.changeSelection('pointer', () => gesture.apply(this, position, event));
        this.revealActive(true);
    }
}
