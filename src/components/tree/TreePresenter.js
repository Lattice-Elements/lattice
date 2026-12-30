import ComponentPresenter from '../../core/ComponentPresenter.js';
import { provisionNodes } from '../../core/provision.js';
import { publishSelection } from '../../core/selectionPublishing.js';
import { writeAttribute } from '../../core/shared.js';
import Typeahead from '../../core/Typeahead.js';
import RovingFocus from '../../mixins/RovingFocus.js';
import { SelectionMode, Size } from '../../mixins/properties.js';
import { treeKeyAction } from './treeKeyboard.js';
import styles from './tree.css';

const ITEM_SELECTOR = '.ltc-tree-item';
const COLLAPSED_ITEM_SELECTOR = '.ltc-tree-item:not([expanded])';
const ICON_TEMPLATE_SELECTOR = ':scope > [data-slot="expand-icon"], '
    + ':scope > [data-slot="collapse-icon"]';

export default class TreePresenter extends ComponentPresenter.with(
    RovingFocus,
    SelectionMode,
    Size
) {
    static marker = 'ltc-tree';
    static styles = styles;

    static get methods() {
        return ['provision'];
    }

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

    get iconTemplates() {
        this.state.iconTemplates ??= this.findIconTemplates();
        return this.state.iconTemplates;
    }

    findIconTemplates() {
        const templates = {};
        for (const icon of this.host.querySelectorAll(ICON_TEMPLATE_SELECTOR))
            templates[icon.dataset.slot] ??= icon;
        return templates;
    }

    iconFor(key) {
        const template = this.iconTemplates[key];
        if (!template) return null;
        const icon = template.cloneNode(true);
        for (const element of [icon, ...icon.querySelectorAll('[id]')])
            element.removeAttribute('id');
        return icon;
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
        this.host.replaceChildren(...this.provisionItems(provision));
    }

    provisionItems(provision) {
        const nest = (item, nested) => item.append(...this.provisionItems(nested));
        return provisionNodes(this.host.ownerDocument, provision, 'ltc-tree-item', nest);
    }

    get selectedItems() {
        return this.rovingItems.filter(item => item.selected);
    }

    get selection() {
        return this.selectedItems.map(item => item.selectionValue);
    }

    getNewSelection(item) {
        if (this.selectionMode === 'single') return [item];
        if (this.selectionMode === 'leaf')
            return item.isLeaf ? [item] : [];
        const selection = this.selectedItems;
        return item.selected
            ? selection.filter(selected => selected !== item)
            : [...selection, item];
    }

    chooseItem(item, source) {
        const selection = new Set(this.getNewSelection(item));
        this.changeSelection(source, () => this.applySelection(selection));
    }

    applySelection(selection) {
        for (const item of this.selectedItems)
            if (!selection.has(item)) item.deselect();
        for (const item of selection)
            item.select();
    }

    changeSelection(source, change) {
        this.state.changingSelection = true;
        this.state.selectionChanged = false;
        change();
        this.state.changingSelection = false;
        if (this.state.selectionChanged) this.announceSelection(source);
    }

    noteSelectionChange() {
        if (!this.state.built) return;
        this.state.selectionChanged = true;
        if (!this.state.changingSelection) this.announceSelection('api');
    }

    announceSelection(source) {
        const selection = this.selection;
        this.emit('ltc-selection-change', { selection, source });
        publishSelection(this.host, selection);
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

    focusMatchingItem(key) {
        this.state.typeahead ??= new Typeahead();
        const items = this.focusableItems;
        this.focusItem(this.state.typeahead.match(key, items, this.currentItem));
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
        this.chooseItem(node, 'pointer');
        if (this.canFocusItem(node)) this.focusItem(node);
    }

    handleKeyDown(event) {
        if (!this.ownsItem(event.target)) return;
        const action = treeKeyAction(event, this.direction);
        if (!action) return;
        event.preventDefault();
        action(this, event.target, event.key);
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
