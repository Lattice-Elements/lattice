import { nextSort } from './sortGestures.js';

const ColumnHeaders = {
    id: 'ColumnHeaders',

    headerCellOf(node) {
        const cell = node.closest('th');
        return cell?.parentNode === this.state.headerRow ? cell : null;
    },

    colFor(cell) {
        return this.state.colgroup.children[cell.cellIndex];
    },

    finishResize(column, width) {
        this.state.widths.set(column, width);
        this.emit('ltc-column-resize', { column, width });
    },

    sortBy(cell, event) {
        this.state.sortSource = event.detail === 0 ? 'keyboard' : 'pointer';
        const column = cell.getAttribute('data-column');
        this.sort = nextSort(this.sort, column, event, id => this.isSortedBySource(id));
    },

    isSortedBySource(id) {
        const column = this.state.columns.find(candidate => candidate.id === id);
        return Boolean(column?.sortedBySource);
    },
};

export default ColumnHeaders;
