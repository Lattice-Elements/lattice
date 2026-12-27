import { resolveItems } from '../../core/provision.js';
import { expansionKeyAction } from '../../core/rows/expansionKeyboard.js';
import { writeAttribute } from '../../core/shared.js';
import Chevron from '../../mixins/Chevron.js';
import RowExpansion from '../../mixins/RowExpansion.js';
import DataTablePresenter from '../data-table/DataTablePresenter.js';
import styles from './dataTreegrid.css';

const CHEVRON_SELECTOR = '[data-chevron]';

function isItem(value) {
    return value !== undefined && value !== null;
}

export default class DataTreegridPresenter extends DataTablePresenter.with(
    Chevron,
    RowExpansion
) {
    static marker = 'ltc-data-treegrid';
    static styles = [DataTablePresenter.styles, styles];

    static get methods() {
        return [
            ...super.methods,
            'expand', 'collapse', 'expandAll', 'collapseAll', 'isExpanded',
        ];
    }

    constructor(host) {
        super(host);
        this.state.table.setAttribute('role', 'treegrid');
    }

    get items() {
        return this.state.roots ?? [];
    }

    createRow() {
        const row = super.createRow();
        const cell = row.cells[0];
        if (!cell) return row;
        const chevron = this.createChevron();
        chevron.setAttribute('data-chevron', '');
        const content = this.host.ownerDocument.createElement('span');
        content.setAttribute('data-content', '');
        cell.append(chevron, content);
        return row;
    }

    cellContentOf(row, index) {
        return index === 0 ? row.cells[0].lastElementChild : row.cells[index];
    }

    renderRow(row, position) {
        const entry = this.state.rows.entryAt(position);
        const expanded = entry.isBranch ? this.isExpandedEntry(entry) : null;
        row.setAttribute('aria-level', String(entry.level));
        row.setAttribute('aria-setsize', String(entry.setSize));
        row.setAttribute('aria-posinset', String(entry.posInSet));
        writeAttribute(row, 'aria-expanded', expanded);
        row.style.setProperty('--ltc-data-treegrid-depth', String(entry.level - 1));
        super.renderRow(row, position);
    }

    applyProvision() {
        const roots = resolveItems(this.state.provision.items);
        this.state.roots = roots;
        this.adoptTreeRows(this.createTreeRows(roots, this.sortSpecs), this.selectAdded);
    }

    resortRows() {
        const rows = this.state.rows;
        if (!rows) return;
        rows.sort(this.sortSpecs);
        this.refreshRows();
    }

    select(items, options = {}) {
        const active = options.active === undefined ? items.at(-1) : options.active;
        this.revealItems(isItem(active) ? [...items, active] : items, 'api');
        super.select(items, options);
    }

    scrollToItem(item, options) {
        this.revealItems([item], 'api');
        super.scrollToItem(item, options);
    }

    keyActionFor(event) {
        return expansionKeyAction(event, this.direction) ?? super.keyActionFor(event);
    }

    handleClick(event) {
        const position = this.rowPositionOf(event.target);
        if (position < 0 || !event.target.closest(CHEVRON_SELECTOR))
            return super.handleClick(event);
        this.changeSelection('pointer', () => this.toggleBranchAt(position));
        this.revealActive(true);
    }

    toggleBranchAt(position) {
        this.focusAt(position);
        this.toggleExpanded(this.state.rows.entryAt(position), 'pointer');
    }
}
