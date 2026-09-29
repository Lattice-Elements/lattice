import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures['tab-group'] ??= {};
fixtures['tab-group']['web-awesome'] = webAwesomeFixtures['tab-group'];

export default componentLifecycle('tab-group', 'web-awesome', fixtures['tab-group']['web-awesome']);
