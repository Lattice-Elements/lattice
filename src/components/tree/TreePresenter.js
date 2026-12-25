import ComponentPresenter from '../../core/ComponentPresenter.js';
import { provisionNodes } from '../../core/provision.js';
import { publishSelection } from '../../core/selectionPublishing.js';
import { writeAttribute } from '../../core/shared.js';
import RovingFocus from '../../mixins/RovingFocus.js';
import { SelectionMode, Size } from '../../mixins/properties.js';
import { treeKeyAction } from './treeKeyboard.js';
import styles from './tree.css';

const ITEM_SELECTOR = '.ltc-tree-item';
const COLLAPSED_ITEM_SELECTOR = '.ltc-tree-item:not([expanded])';

export default class TreePresenter extends ComponentPresenter.with(
    RovingFocus,
    SelectionMode,
    Size
) {
    static styles = styles;

    static get methods() {
        return ['provision'];
    }

    #selection = [];

    constructor(host) {
        super(host);
        this.watch('selectionMode', () => this.updateMultiselectable());
        host.addEventListener('click', event => this.handleClick(event));
        host.addEventListener('keydown', event => this.handleKeyDown(event));
        host.addEventListener('focusin', event => this.handleFocusIn(event));
        host.addEventListener('ltc-collapse', event => this.handleCollapse(event));
    }

    get wrapsFocus() {
        return false;
    }

    get rovingItems() {
        return [...this.host.querySelectorAll(ITEM_SELECTOR)];
    }

    get direction() {
        return this.host.matches(':dir(rtl)') ? 'rtl' : 'ltr';
    }

    canFocusItem(item) {
        if (item.disabled) return false;
        const collapsed = item.parentElement.closest(COLLAPSED_ITEM_SELECTOR);
        return !collapsed || !this.host.contains(collapsed);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'tree');
        this.updateMultiselectable();
    }

    connected() {
        this.host.setAttribute('data-tree-root', '');
    }

    updateMultiselectable() {
        if (!this.state.built) return;
        const multiple = this.selectionMode === 'multiple';
        writeAttribute(this.host, 'aria-multiselectable', multiple ? 'true' : null);
    }

    provision(provision) {
        this.clear();
        this.#selection = [];
        this.host.replaceChildren(...this.provisionItems(provision));
    }

    provisionItems(provision) {
        const nest = (item, nested) => item.append(...this.provisionItems(nested));
        return provisionNodes(this.host.ownerDocument, provision, 'ltc-tree-item', nest);
    }

    get selection() {
        return this.#selection.map(node => node.selectionValue);
    }

    set selection(nodes) {
        this.clear();
        for (const node of nodes)
            node.select();
        this.#selection = nodes;
        this.emit('ltc-selection-change', { selection: this.selection });
        publishSelection(this.host, this.selection);
    }

    clear() {
        if (!this.#selection) return;
        for (const node of this.#selection)
            node.deselect();
    }

    getNewSelection(node) {
        if (this.selectionMode === 'single') return [node];
        if (this.selectionMode === 'leaf')
            return node.isLeaf ? [node] : [];
        const oldSelection = this.#selection;
        return oldSelection.includes(node)
            ? oldSelection.filter(n => n !== node)
            : [...oldSelection, node];
    }

    chooseItem(item) {
        this.selection = this.getNewSelection(item);
    }

    setCurrentItem(item) {
        if (!item) return;
        this.currentItem?.setAttribute('tabindex', '-1');
        item.setAttribute('tabindex', '0');
        this.state.currentItem = item;
    }

    adoptItem(item) {
        const current = this.state.currentItem;
        if (current && (current.selected || !item.selected)) return;
        if (!this.canFocusItem(item)) return;
        this.setCurrentItem(item);
    }

    releaseItem(item) {
        if (item !== this.state.currentItem || !this.host.isConnected) return;
        this.state.currentItem = null;
        this.setCurrentItem(this.focusableItems[0]);
    }

    expandOrEnter(item) {
        if (item.isLeaf) return;
        if (!item.expanded) {
            item.expanded = true;
            return;
        }
        const child = this.itemNear(item, 1);
        if (item.contains(child)) this.focusItem(child);
    }

    collapseOrLeave(item) {
        if (!item.isLeaf && item.expanded) {
            item.expanded = false;
            return;
        }
        this.focusItem(this.parentItemOf(item));
    }

    parentItemOf(item) {
        const parent = item.parentElement.closest(ITEM_SELECTOR);
        return parent && this.host.contains(parent) ? parent : null;
    }

    ownsItem(node) {
        return node.classList.contains('ltc-tree-item')
            && node.closest('[data-tree-root]') === this.host;
    }

    handleClick(event) {
        const node = event.target.closest(ITEM_SELECTOR);
        if (!node) return;
        this.chooseItem(node);
        if (this.canFocusItem(node)) this.focusItem(node);
    }

    handleKeyDown(event) {
        if (!this.ownsItem(event.target)) return;
        const action = treeKeyAction(event.key, this.direction);
        if (!action) return;
        event.preventDefault();
        action(this, event.target);
    }

    handleFocusIn(event) {
        if (!this.ownsItem(event.target)) return;
        this.setCurrentItem(event.target);
    }

    handleCollapse(event) {
        const item = event.target;
        const current = this.currentItem;
        if (!current || current === item || !item.contains(current)) return;
        const hadFocus = current.matches(':focus');
        this.setCurrentItem(item);
        if (hadFocus) item.focus();
    }
}
