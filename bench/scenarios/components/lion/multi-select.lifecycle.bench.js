import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { installLionFixtures } from '../../../support/component-fixtures-lion.js';

installLionFixtures();
export default componentLifecycle('multi-select', 'lion', fixtures['multi-select'].lion);
