import ComponentPresenter from '../../core/ComponentPresenter.js';
import { SelectionMode, Size } from '../../mixins/properties.js';
import styles from './tree.css';

export default class TreePresenter extends ComponentPresenter.with(
    SelectionMode,
    Size
) {
    static styles = styles;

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

    }

    get selection() {
        return this.#selection;
    }

    set selection(nodes) {
        this.deselect();
        for (const node of nodes)
            node.select();
        this.#selection = nodes;
    }

    deselect() {
        if (!this.selection) return;
        for (const node of this.selection)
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
