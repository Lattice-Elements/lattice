import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.badge['web-awesome'] = webAwesomeFixtures.badge;

export default componentLifecycle('badge', 'web-awesome', fixtures.badge['web-awesome']);
