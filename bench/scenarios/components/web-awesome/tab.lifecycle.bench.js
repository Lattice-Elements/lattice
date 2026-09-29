import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.tab ??= {};
fixtures.tab['web-awesome'] = webAwesomeFixtures.tab;

export default componentLifecycle('tab', 'web-awesome', fixtures.tab['web-awesome']);
