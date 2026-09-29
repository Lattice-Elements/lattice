import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.drawer ??= {};
fixtures.drawer['web-awesome'] = webAwesomeFixtures.drawer;

export default componentLifecycle('drawer', 'web-awesome', fixtures.drawer['web-awesome']);
