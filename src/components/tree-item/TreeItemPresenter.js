import ComponentPresenter from '../../core/ComponentPresenter.js';
import { writeAttribute } from '../../core/shared.js';
import BodyText from '../../mixins/BodyText.js';
import Chevron from '../../mixins/Chevron.js';
import IconSlots, { EXPAND_ICON_SLOTS } from '../../mixins/IconSlots.js';
import { Disabled, Expanded, Value, Selected } from '../../mixins/properties.js';
import styles from './treeItem.css';

export default class TreeItemPresenter extends ComponentPresenter.with(
    BodyText,
    Chevron,
    Disabled,
    Expanded,
    IconSlots,
    Selected,
    Value
) {
    static marker = 'ltc-tree-item';
    static styles = styles;

    static get methods() {
        return ['select', 'deselect', 'append', 'focus', 'getTextLabel'];
    }

    static get getters() {
        return ['selectionValue'];
    }

    constructor(host) {
        super(host);
        this.watch('expanded', () => this.updateExpanded());
        this.watch('selected', () => this.updateSelected());
        this.watch('disabled', () => this.updateDisabled());
    }

    connected() {
        const branch = this.host.parentElement;
        const owner = branch?.parentElement?.presenter;
        this.parentTreeItem = owner?.nodes === branch ? owner : null;
        this.syncChevron();
        this.parentTreeItem?.syncChevron();
        this.joinTree();
    }

    joinTree() {
        this.state.tree = this.findTree();
        this.state.tree?.adoptItem(this.host);
    }

    findTree() {
        const parentTree = this.parentTreeItem?.state.tree;
        if (parentTree) return parentTree;
        const parent = this.host.parentElement;
        if (parent?.hasAttribute('data-tree-root')) return parent.presenter;
        return this.host.closest('[data-tree-root]')?.presenter;
    }

    disconnected() {
        const previousParent = this.parentTreeItem;
        this.parentTreeItem = null;
        previousParent?.syncChevron();
        this.state.tree?.releaseItem(this.host);
        this.state.tree = null;
    }

    get expandIcons() {
        this.state.expandIcons ??= this.bindExpandIcons(this.findExpandIcons());
        return this.state.expandIcons;
    }

    findExpandIcons() {
        const adopted = this.shouldAdopt() && this.adoptExpandIcons(this.body);
        return adopted || this.createExpandIcons();
    }

    createExpandIcons() {
        this.adoptTreeIcons();
        return this.iconsFor(EXPAND_ICON_SLOTS, this.createChevron);
    }

    bindExpandIcons(icons) {
        for (const icon of icons)
            icon.addEventListener('click', event => this.handleExpandIconClick(event));
        return icons;
    }

    adoptTreeIcons() {
        for (const key of EXPAND_ICON_SLOTS) {
            if (this.hasSlottedIcon(key)) continue;
            const icon = this.state.tree?.iconFor(key);
            if (icon) this.attachIcon(key, [icon]);
        }
    }

    handleExpandIconClick(event) {
        event.stopPropagation();
        this.toggle();
    }

    attachChevron() {
        const icons = this.expandIcons;
        if (icons[0].parentNode === this.body) return;
        this.body.prepend(...icons);
    }

    syncChevron() {
        if (!this.body) return;
        this.updateAriaExpanded();
        if (this.hasChildren)
            return this.attachChevron();
        for (const icon of this.state.expandIcons ?? []) icon.remove();
    }

    isTreeNode(node) {
        if (node?.nodeType !== Node.ELEMENT_NODE) return false;
        const registry = this.host.ownerDocument.defaultView.customElements;
        const Component = registry.get(node.localName);
        return Boolean(Component?.isTreeItem);
    }

    getSlotKey(node) {
        return this.isTreeNode(node)
            ? 'nodes'
            : super.getSlotKey(node);
    }

    get slots() {
        return {
            'expand-icon': null,
            'collapse-icon': null,
            body: () => this.createBodySlot(),
            nodes: () => {
                this.nodes ||= this.host.ownerDocument.createElement('div');
                this.nodes.setAttribute('data-slot', 'nodes');
                return this.nodes;
            },
        };
    }

    attach(key, ...nodes) {
        if (EXPAND_ICON_SLOTS.includes(key)) return this.attachIcon(key, nodes);
        super.attach(key, ...nodes);
    }

    get managedChildNodes() {
        return [this.body, ...(this.state.expandIcons ?? [])];
    }

    get parentItem() {
        const branch = this.host.parentElement;
        if (this.isTreeNode(branch)) return branch;
        const owner = branch?.parentElement;
        return owner?.presenter?.nodes === branch ? owner : null;
    }

    get childItems() {
        const container = this.nodes ?? this.host;
        return [...container.children].filter(node => this.isTreeNode(node));
    }

    get selectionValue() {
        return this.value ?? this.getTextLabel();
    }

    getTextLabel() {
        return this.text;
    }

    get hasChildren() {
        if (!this.nodes) return null;
        return this.nodes.children.length > 0;
    }

    adopt() {
        const body = this.adoptBodySlot();
        if (!body) return false;
        const nodes = this.adoptSlot('nodes');
        if (nodes) this.nodes = nodes;
        return true;
    }

    build() {
        if (this.state.built) return;
        if (!this.state.tree) this.joinTree();
        super.build();
        this.host.setAttribute('role', 'treeitem');
        if (this.hasChildren) this.attachChevron();
        this.updateAriaExpanded();
        if (this.selected) this.updateAriaSelected();
        if (this.disabled) this.updateDisabled();
    }

    updateExpanded() {
        if (!this.state.built) return;
        this.updateAriaExpanded();
        this.emit(this.expanded ? 'ltc-expand' : 'ltc-collapse');
    }

    updateAriaExpanded() {
        if (!this.hasChildren) return this.host.removeAttribute('aria-expanded');
        this.nodes.setAttribute('role', 'group');
        this.host.setAttribute('aria-expanded', String(this.expanded));
    }

    updateSelected() {
        if (!this.state.built) return;
        this.updateAriaSelected();
        this.state.tree?.noteSelectionChange();
    }

    updateAriaSelected() {
        writeAttribute(this.host, 'aria-selected', this.selected ? 'true' : null);
    }

    updateDisabled() {
        if (!this.state.built) return;
        writeAttribute(this.host, 'aria-disabled', this.disabled ? 'true' : null);
    }

    focus(options) {
        if (!this.host.hasAttribute('tabindex')) this.host.tabIndex = -1;
        HTMLElement.prototype.focus.call(this.host, options);
    }

    toggle() {
        this.expanded = !this.expanded;
    }

    select() {
        this.selected = true;
    }

    deselect() {
        this.selected = false;
    }

    append(...nodes) {
        if (!this.nodes) return this.appendToHost(...nodes);
        const groups = Map.groupBy(nodes, node => this.isTreeNode(node));
        const treeNodes = groups.get(true) || [];
        const otherNodes = groups.get(false) || [];
        this.nodes.append(...treeNodes);
        this.appendToHost(...otherNodes);
        this.syncChevron();
    }
}
