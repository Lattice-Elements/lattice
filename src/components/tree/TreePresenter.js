import ComponentPresenter from '../../core/ComponentPresenter.js';
import { provisionNodes } from '../../core/provision.js';
import { publishSelection } from '../../core/selectionPublishing.js';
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
}
