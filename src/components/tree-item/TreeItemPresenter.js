import ComponentPresenter from '../../core/ComponentPresenter.js';
import Chevron from '../../mixins/Chevron.js';
import { Disabled, Expanded, Value, Selected } from '../../mixins/properties.js';
import styles from './treeItem.css';

export default class TreeItemPresenter extends ComponentPresenter.with(
    Chevron,
    Disabled,
    Expanded,
    Selected,
    Value
) {
    static styles = styles;

    static get methods() {
        return ['select', 'deselect', 'append'];
    }

    static get getters() {
        return ['selectionValue'];
    }

    connected() {
        const branch = this.host.parentElement;
        const owner = branch?.parentElement?.presenter;
        this.parentTreeItem = owner?.nodes === branch ? owner : null;
        this.syncChevron();
        this.parentTreeItem?.syncChevron();
    }

    disconnected() {
        const previousParent = this.parentTreeItem;
        this.parentTreeItem = null;
        previousParent?.syncChevron();
    }

    attachChevron() {
        if (this.state.chevron) return;
        this.state.chevron = this.createChevron();
        this.body.prepend(this.state.chevron);
        this.state.chevron.addEventListener('click', event => {
            event.stopPropagation();
            this.toggle();
        });
    }

    syncChevron() {
        if (!this.body) return;
        if (this.hasChildren)
            return this.attachChevron();
        this.state.chevron?.remove();
        delete this.state.chevron;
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
            body: () => this.createBodySlot(),
            nodes: () => {
                this.nodes ||= this.host.ownerDocument.createElement('div');
                this.nodes.setAttribute('data-slot', 'nodes');
                return this.nodes;
            }
        };
    }

    get selectionValue() {
        return this.value ?? this.body?.textContent.trim();
    }

    get hasChildren() {
        if (!this.nodes) return null;
        return this.nodes.children.length > 0;
    }

    build() {
        super.build();
        if (this.hasChildren) this.attachChevron();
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
