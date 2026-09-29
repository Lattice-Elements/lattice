import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { installShoelaceFixtures } from '../../../support/component-fixtures-shoelace.js';

installShoelaceFixtures();
export default componentLifecycle('visually-hidden', 'shoelace', fixtures['visually-hidden'].shoelace);
