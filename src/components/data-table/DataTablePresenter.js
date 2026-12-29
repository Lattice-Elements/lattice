import ComponentPresenter from '../../core/ComponentPresenter.js';
import { resolveItems } from '../../core/provision.js';
import { gestureFor } from '../../core/rowSelection/selectionGestures.js';
import { reconcileSelection } from '../../core/rowSelection/selectionSurvival.js';
import { writeAttribute } from '../../core/shared.js';
import {
    AriaLabel, Columns, SelectAdded, SelectionMode, Sort,
} from '../../mixins/properties.js';
import RowSelection from '../../mixins/RowSelection.js';
import VirtualRows from '../../mixins/VirtualRows.js';
import ColumnResizer from './ColumnResizer.js';
import ColumnTypeahead from './ColumnTypeahead.js';
import { dataTableKeyAction } from './dataTableKeyboard.js';
import { nextSort } from './sortGestures.js';
import { renderHeader, renderSortState } from './tableHeader.js';
import TableColumn from './TableColumn.js';
import TableRows, { sortSpecs } from './TableRows.js';
import { TABLE_SELECTION_MODES } from './tableSelectionModes.js';
import styles from './dataTable.css';

const HEADER_ROWS = 1;
const NO_POINTER_EVENT = {};
const NO_MODIFIERS = {};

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
    Sort,
    VirtualRows
) {
    static marker = 'ltc-data-table';
    static styles = styles;

    static get methods() {
        return [
            'provision', 'virtualize', 'refresh', 'select', 'moveActive', 'scrollToItem',
            'itemFor', 'columnFor', 'focus',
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

    get selectionModes() {
        return TABLE_SELECTION_MODES;
    }

    get managedChildNodes() {
        return [this.state.table];
    }

    get rowContainer() {
        return this.state.body;
    }

    get rowInset() {
        return this.state.table.tHead.offsetHeight;
    }

    get items() {
        return this.state.rows?.displayItems ?? [];
    }

    get typeaheadColumn() {
        const { columns } = this.state;
        return columns.find(column => column.typeahead) ?? columns[0] ?? null;
    }

    get sortSpecs() {
        return sortSpecs(this.sort, this.state.columns);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.prepend(this.state.table);
        this.attachWindow();
        this.applyColumns();
        this.updateSelectionMode();
        if (this.state.provision) this.applyProvision();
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
        const item = this.state.rows.itemAt(position);
        this.renderCells(row, position, item);
        row.setAttribute('aria-rowindex', String(position + HEADER_ROWS + 1));
        this.updateRowState(row, position, this.tabPosition);
        this.state.provision.render?.(row, item);
    }

    renderCells(row, position, item) {
        const { rows, columns } = this.state;
        for (let index = 0; index < columns.length; index++) {
            const column = columns[index];
            const value = rows.valueAt(column, position);
            column.renderCell(this.cellContentOf(row, index), item, value);
        }
    }

    cellContentOf(row, index) {
        return row.cells[index];
    }

    updateRowState(row, position, tabPosition) {
        const { rows, selection } = this.state;
        const key = rows.keyAt(position);
        const selected = this.selectionMode === 'none' ? null : selection.has(key);
        writeAttribute(row, 'aria-selected', selected);
        writeAttribute(row, 'data-active', key === selection.active ? '' : null);
        row.tabIndex = position === tabPosition ? 0 : -1;
    }

    applyProvision() {
        const { provision, selection, rows: previous } = this.state;
        const items = resolveItems(provision.items);
        const rows = new TableRows(items, item => this.keyOf(item));
        rows.sort(this.sortSpecs);
        const before = selection.clone();
        reconcileSelection(selection, previous?.displayKeys, rows, this.selectAdded);
        this.state.rows = rows;
        this.resetWindow();
        if (previous && !selection.equals(before)) this.announceSelection('api');
    }

    resetWindow() {
        super.resetWindow();
        writeAttribute(this.state.table, 'aria-rowcount', this.rowCount + HEADER_ROWS);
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

    scrollToItem(item, { align = 'nearest' } = {}) {
        const position = this.state.rows?.positionOf(this.keyOf(item)) ?? -1;
        if (position < 0) return;
        this.state.window.scrollToIndex(position, align);
    }

    columnFor(node) {
        let cell = node;
        while (cell && !this.isTableCell(cell)) cell = cell.parentNode;
        if (!cell || cell.parentNode.hasAttribute('data-spacer')) return null;
        return this.state.columns[cell.cellIndex]?.id ?? null;
    }

    isTableCell(node) {
        const row = node.parentNode;
        return row === this.state.headerRow || row?.parentNode === this.state.body;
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
        const column = cell.getAttribute('data-column');
        this.sort = nextSort(this.sort, column, event, id => this.isSortedBySource(id));
    }

    isSortedBySource(id) {
        const column = this.state.columns.find(candidate => candidate.id === id);
        return Boolean(column?.sortedBySource);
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
        const action = this.keyActionFor(event);
        if (!action) return;
        event.preventDefault();
        this.changeSelection('keyboard', () => action(this, event));
        this.revealActive(true);
    }

    focusMatching(key) {
        if (!this.typeaheadColumn) return;
        const textAt = position => this.typeaheadTextAt(position);
        this.state.typeahead ??= new ColumnTypeahead(textAt);
        const positions = Array.from({ length: this.rowCount }, (_, index) => index);
        const match = this.state.typeahead.match(key, positions, this.activePosition);
        if (match !== null) this.navigateTo(match, NO_MODIFIERS);
    }

    typeaheadTextAt(position) {
        const column = this.typeaheadColumn;
        return column.textOf(this.state.rows.valueAt(column, position));
    }

    keyActionFor(event) {
        return dataTableKeyAction(event);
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
