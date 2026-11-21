import ComponentPresenter from '../../core/ComponentPresenter.js';
import Chevron from '../../mixins/Chevron.js';
import { Disabled, Expanded, Selected } from '../../mixins/properties.js';
import styles from './treeItem.css';

export default class TreeItemPresenter extends ComponentPresenter.with(
    Chevron,
    Disabled,
    Expanded,
    Selected
).proxy('select', 'deselect', 'append') {
    static styles = styles;

    connected() {
        this.host.addEventListener('tree-item-disconnected', event => {
            if (event.target === this.host) return;
            if (this.hasChildren) return;
            this.state.chevron.remove();
            delete this.state.chevron;
        });
    }

    disconnected() {
        this.emit('tree-item-disconnected');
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

    isTreeNode(node) {
        if (node.nodeType !== Node.ELEMENT_NODE) return false;
        const registry = this.host.ownerDocument.defaultView.customElements;
        const Component = registry.get(node.localName);
        return Component?.isTreeItem;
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
                this.nodes.className = 'ltc-tree-branch';
                return this.nodes;
            }
        };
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
        const isOpen = this.host.hasAttribute('open');
        this.host.toggleAttribute('open', !isOpen);
    }

    select() {
        this.selected = true;
    }

    deselect() {
        this.selected = false;
    }

    appendToHost(...nodes) {
        Element.prototype.append.call(this.host, ...nodes);
    }

    attach(key, ...nodes) {
        this.appendToHost(...nodes);
    }

    append(node) {
        if (!this.isTreeNode(node))
            return this.appendToHost(node);
        this.nodes.append(node);
        this.attachChevron();
    }
}
