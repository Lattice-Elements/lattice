import ComponentPresenter from '../../core/ComponentPresenter.js';
import { resolveItems } from '../../core/provision.js';
import { gestureFor } from '../../core/rowSelection/selectionGestures.js';
import { writeAttribute } from '../../core/shared.js';
import Chevron from '../../mixins/Chevron.js';
import { AriaLabel, SelectionMode } from '../../mixins/properties.js';
import RowExpansion from '../../mixins/RowExpansion.js';
import RowSelection from '../../mixins/RowSelection.js';
import VirtualRows from '../../mixins/VirtualRows.js';
import { dataTreeKeyAction } from './dataTreeKeyboard.js';
import LabelTypeahead from './LabelTypeahead.js';
import { TREE_SELECTION_MODES } from './treeSelectionModes.js';
import styles from './dataTree.css';

const CHEVRON_SELECTOR = '[data-chevron]';

function labelOf(item) {
    return item.label;
}

function isItem(value) {
    return value !== undefined && value !== null;
}

export default class DataTreePresenter extends ComponentPresenter.with(
    AriaLabel,
    Chevron,
    RowExpansion,
    RowSelection,
    SelectionMode,
    VirtualRows
) {
    static marker = 'ltc-data-tree';
    static styles = styles;

    static get methods() {
        return [
            'provision', 'virtualize', 'select', 'moveActive', 'scrollToItem', 'itemFor',
            'focus', 'expand', 'collapse', 'expandAll', 'collapseAll', 'isExpanded',
        ];
    }

    static get getters() {
        return ['items', 'selection', 'selectedItems', 'activeItem'];
    }

    constructor(host) {
        super(host);
        const tree = host.ownerDocument.createElement('div');
        tree.setAttribute('role', 'tree');
        this.control = tree;
        this.state.tree = tree;
        this.watch('selectionMode', () => this.updateSelectionMode());
        host.addEventListener('click', event => this.handleClick(event));
        host.addEventListener('keydown', event => this.handleKeyDown(event));
        host.addEventListener('contextmenu', event => this.handleContextMenu(event));
    }

    get managedChildNodes() {
        return [this.state.tree];
    }

    get rowContainer() {
        return this.state.tree;
    }

    get rowInset() {
        return 0;
    }

    get selectionModes() {
        return TREE_SELECTION_MODES;
    }

    get items() {
        return this.state.roots ?? [];
    }

    get direction() {
        return this.host.matches(':dir(rtl)') ? 'rtl' : 'ltr';
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.prepend(this.state.tree);
        this.attachWindow();
        this.updateSelectionMode();
        if (this.state.provision) this.applyProvision();
    }

    createRow() {
        const document = this.host.ownerDocument;
        const row = document.createElement('div');
        row.setAttribute('role', 'treeitem');
        row.tabIndex = -1;
        const chevron = this.createChevron();
        chevron.setAttribute('data-chevron', '');
        const label = document.createElement('span');
        label.setAttribute('data-label', '');
        row.append(chevron, label);
        return row;
    }

    createSpacer() {
        const spacer = this.host.ownerDocument.createElement('div');
        spacer.setAttribute('aria-hidden', 'true');
        spacer.setAttribute('data-spacer', '');
        return spacer;
    }

    renderRow(row, position) {
        const entry = this.state.rows.entryAt(position);
        const expanded = entry.isBranch ? this.isExpandedEntry(entry) : null;
        row.setAttribute('aria-level', String(entry.level));
        row.setAttribute('aria-setsize', String(entry.setSize));
        row.setAttribute('aria-posinset', String(entry.posInSet));
        writeAttribute(row, 'aria-expanded', expanded);
        row.style.setProperty('--ltc-data-tree-depth', String(entry.level - 1));
        this.renderLabel(row.lastElementChild, entry.item);
        this.updateRowState(row, position, this.tabPosition);
        this.state.provision.render?.(row, entry.item);
    }

    renderLabel(label, item) {
        const render = this.state.provision.renderLabel;
        if (render) return render(label, item);
        label.textContent = this.labelOf(item);
    }

    labelOf(item) {
        return String((this.state.provision.label ?? labelOf)(item) ?? '');
    }

    updateRowState(row, position, tabPosition) {
        const entry = this.state.rows.entryAt(position);
        const selectable = this.mode.isSelectable(entry);
        const selected = selectable ? this.state.selection.has(entry.key) : null;
        writeAttribute(row, 'aria-selected', selected);
        row.tabIndex = position === tabPosition ? 0 : -1;
    }

    applyProvision() {
        const roots = resolveItems(this.state.provision.items);
        this.state.roots = roots;
        this.adoptTreeRows(this.createTreeRows(roots));
    }

    updateSelectionMode() {
        if (!this.built) return;
        const multiple = this.selectionMode === 'multiple';
        writeAttribute(this.state.tree, 'aria-multiselectable', multiple ? 'true' : null);
        if (this.state.rows) this.updateRowStates();
    }

    chooseLeafAt(position) {
        const entry = this.state.rows.entryAt(position);
        if (!entry.isBranch) return this.selectOnlyAt(position);
        this.focusAt(position);
        this.toggleExpanded(entry, this.state.source);
    }

    selectLeafAt(position) {
        const entry = this.state.rows.entryAt(position);
        if (entry.isBranch) return this.focusAt(position);
        this.selectOnlyAt(position);
    }

    focusMatching(key) {
        this.state.typeahead ??= new LabelTypeahead(item => this.labelOf(item));
        const rows = this.state.rows;
        const match = this.state.typeahead.match(key, rows.rows, this.activeEntry);
        if (match) this.focusAt(rows.positionOf(match.key));
    }

    select(items, options = {}) {
        const active = options.active === undefined ? items.at(-1) : options.active;
        this.revealItems(isItem(active) ? [...items, active] : items, 'api');
        super.select(items, options);
    }

    scrollToItem(item, { align = 'nearest' } = {}) {
        if (!this.state.rows) return;
        this.revealItems([item], 'api');
        const position = this.state.rows.positionOf(this.keyOf(item));
        if (position >= 0) this.state.window.scrollToIndex(position, align);
    }

    isSelectedAt(position) {
        return this.state.selection.has(this.state.rows.keyAt(position));
    }

    runGesture(source, gesture) {
        this.state.source = source;
        this.changeSelection(source, gesture);
        this.revealActive(true);
    }

    handleClick(event) {
        const position = this.rowPositionOf(event.target);
        if (position < 0) return;
        if (event.target.closest(CHEVRON_SELECTOR))
            return this.runGesture('pointer', () => this.toggleBranchAt(position));
        const gesture = gestureFor(this.mode.pointer, event);
        this.runGesture('pointer', () => gesture.apply(this, position, event));
    }

    toggleBranchAt(position) {
        this.focusAt(position);
        this.toggleExpanded(this.state.rows.entryAt(position), 'pointer');
    }

    handleKeyDown(event) {
        if (event.target.parentNode !== this.state.tree || !this.rowCount) return;
        const action = dataTreeKeyAction(event, this.direction);
        if (!action) return;
        event.preventDefault();
        this.runGesture('keyboard', () => action(this, event));
    }

    handleContextMenu(event) {
        const position = this.rowPositionOf(event.target);
        if (position < 0 || this.isSelectedAt(position)) return;
        this.runGesture('pointer', () => this.mode.contextMenu(this, position));
    }
}
