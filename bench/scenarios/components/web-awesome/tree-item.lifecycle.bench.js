import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures['tree-item'] ??= {};
fixtures['tree-item']['web-awesome'] = webAwesomeFixtures['tree-item'];

export default componentLifecycle('tree-item', 'web-awesome', fixtures['tree-item']['web-awesome']);
