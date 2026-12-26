import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { treeReady } from '../../../support/tree-fixtures.js';
import { fixtures } from '../../../support/component-fixtures-lattice.js';

export default [
    ...componentLifecycle('tree-item', 'lattice', fixtures['tree-item']),
    ...componentLifecycle('tree-item', 'lattice', {
        variant: 'leaf',
        markup: '<ltc-tree-item>Item</ltc-tree-item>',
        ready: treeReady,
        update: item => item.select(),
    }),
];
