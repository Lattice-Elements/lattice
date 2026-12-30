import { treeMarkup, treeReady } from '../../../support/tree-fixtures.js';

export default [1, 16, 32].map(depth => ({
    name: `components/tree/lattice leaf remove-append depth-${depth}`,
    metric: 'settled remove-append round trip',
    iterations: 20,
    requires: ['ltc-tree', 'ltc-tree-item'],
    async setup() {
        const container = document.createElement('div');
        container.innerHTML = treeMarkup(depth, true);
        document.body.append(container);
        const parent = [...container.querySelectorAll('ltc-tree-item')].at(-1);
        const leaf = document.createElement('ltc-tree-item');
        leaf.textContent = 'Leaf';
        parent.append(leaf);
        await treeReady(container);
        return { container, parent, leaf };
    },
    async run({ parent, leaf }) {
        leaf.remove();
        parent.append(leaf);
        await treeReady(parent);
    },
    teardown(context) {
        if (!context) return;
        const { container, parent, leaf } = context;
        try {
            if (leaf.parentNode !== parent.presenter.nodes
                || !parent.querySelector(':scope > [data-slot="body"] > .ltc-chevron'))
                throw new Error('Tree mutation benchmark lost its child or chevron');
        } finally {
            container.remove();
        }
    },
}));
