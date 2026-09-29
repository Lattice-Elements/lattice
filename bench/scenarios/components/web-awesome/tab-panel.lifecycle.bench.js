import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures['tab-panel'] ??= {};
fixtures['tab-panel']['web-awesome'] = webAwesomeFixtures['tab-panel'];

export default componentLifecycle('tab-panel', 'web-awesome', fixtures['tab-panel']['web-awesome']);
