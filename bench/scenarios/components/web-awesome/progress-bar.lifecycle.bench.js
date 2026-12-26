import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures['progress-bar'] ??= {};
fixtures['progress-bar']['web-awesome'] = webAwesomeFixtures['progress-bar'];

export default componentLifecycle('progress-bar', 'web-awesome', fixtures['progress-bar']['web-awesome']);
