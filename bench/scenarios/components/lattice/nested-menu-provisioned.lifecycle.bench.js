import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';

export default componentLifecycle(
    'nested-menu-provisioned',
    'lattice',
    fixtures['nested-menu-provisioned'].lattice
);
