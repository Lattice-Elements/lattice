import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures['split-panel'] ??= {};
fixtures['split-panel']['web-awesome'] = webAwesomeFixtures['split-panel'];

export default componentLifecycle('split-panel', 'web-awesome', fixtures['split-panel']['web-awesome']);
