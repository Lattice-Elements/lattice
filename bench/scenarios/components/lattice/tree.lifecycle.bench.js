import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { treeMarkup, treeReady } from '../../../support/tree-fixtures.js';
import { fixtures } from '../../../support/component-fixtures.js';

const shapes = [
    { variant: 'empty', markup: treeMarkup(0) },
    { variant: 'wide-64', markup: treeMarkup(64) },
    { variant: 'deep-32', markup: treeMarkup(32, true) },
    { variant: 'deep-64', markup: treeMarkup(64, true) },
];

export default [
    ...componentLifecycle('tree', 'lattice', fixtures.tree.lattice),
    ...shapes.flatMap(shape => componentLifecycle('tree', 'lattice', {
        ...shape,
        batchSize: 20,
        ready: treeReady,
        update(tree) {
            tree.querySelector('ltc-tree-item')?.click();
        },
    })),
];
