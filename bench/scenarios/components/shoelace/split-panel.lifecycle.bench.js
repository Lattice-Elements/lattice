import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { installShoelaceFixtures } from '../../../support/component-fixtures-shoelace.js';

installShoelaceFixtures();
export default componentLifecycle('split-panel', 'shoelace', fixtures['split-panel'].shoelace);
