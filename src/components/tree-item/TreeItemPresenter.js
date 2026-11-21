import ComponentPresenter from '../../core/ComponentPresenter.js';
import Chevron from '../../mixins/Chevron.js';
import { Disabled, Expanded, Selected } from '../../mixins/properties.js';
import styles from './treeItem.css';

export default class TreeItemPresenter extends ComponentPresenter.with(
    Chevron,
    Disabled,
    Expanded,
    Selected
).proxy('select', 'deselect') {
    static styles = styles;

    attachChevron() {
        this.state.chevron ||= this.createChevron();
        this.body.prepend(this.state.chevron);
        this.state.chevron.addEventListener('click', event => {
            event.stopPropagation();
            this.toggle();
        });
    }

    getSlotKey(node) {
        if (node.nodeType === Node.ELEMENT_NODE) {
            const registry = node.ownerDocument.defaultView?.customElements
                ?? this.root.ownerDocument.defaultView.customElements;
            const Component = registry.get(node.localName);
            if (Component?.isTreeItem) return 'nodes';
        }
        return super.getSlotKey(node);
    }

    get slots() {
        return {
            body: () => this.createBodySlot(),
            nodes: () => {
                this.nodes ||= this.root.ownerDocument.createElement('div');
                this.nodes.className = 'ltc-tree-branch';
                return this.nodes;
            }
        };
    }

    build() {
        super.build();
        if (this.nodes.children.length > 0)
            this.attachChevron();
    }

    toggle() {
        const isOpen = this.root.hasAttribute('open');
        this.root.toggleAttribute('open', !isOpen);
    }

    select() {
        this.selected = true;
    }

    deselect() {
        this.selected = false;
    }
}
