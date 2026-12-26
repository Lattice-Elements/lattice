import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.tabs ??= {};
fixtures.tabs['web-awesome'] = webAwesomeFixtures.tabs;

export default componentLifecycle('tabs', 'web-awesome', fixtures.tabs['web-awesome']);
