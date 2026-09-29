import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.tree ??= {};
fixtures.tree['web-awesome'] = webAwesomeFixtures.tree;

export default componentLifecycle('tree', 'web-awesome', fixtures.tree['web-awesome']);
