import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.switch ??= {};
fixtures.switch['web-awesome'] = webAwesomeFixtures.switch;

export default componentLifecycle('switch', 'web-awesome', fixtures.switch['web-awesome']);
