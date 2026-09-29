import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures['multi-select'] ??= {};
fixtures['multi-select']['web-awesome'] = webAwesomeFixtures['multi-select'];

export default componentLifecycle('multi-select', 'web-awesome', fixtures['multi-select']['web-awesome']);
