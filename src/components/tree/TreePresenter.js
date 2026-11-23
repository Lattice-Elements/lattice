import ComponentPresenter from '../../core/ComponentPresenter.js';
import { SelectionMode, Size } from '../../mixins/properties.js';
import styles from './tree.css';

export default class TreePresenter extends ComponentPresenter.with(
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
        this.host.addEventListener('click', event => {
            const node = event.target.closest('.ltc-tree-item');
            if (!node) return;
            this.selection = this.getNewSelection(node);
        });
    }

    connected() {
        this.host.setAttribute('data-tree-root', '');
    }

    provision(data) {
        for (const node of data.nodes) {
            const item = this.host.ownerDocument.createElement('ltc-tree-item');
            data.render(item, node);
            this.host.append(item);
        }
    }

    get selection() {
        return this.#selection.map(node => {
            return node.hasAttribute('value')
                ? node.getAttribute('value')
                : node.innerText;
        });
    }

    set selection(nodes) {
        this.clear();
        for (const node of nodes)
            node.select();
        this.#selection = nodes;
        this.emit('ltc-selection-change', { selection: this.selection });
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
        const oldSelection = this.selection;
        return oldSelection.includes(node)
            ? oldSelection.filter(n => n !== node)
            : [...oldSelection, node];
    }
}
