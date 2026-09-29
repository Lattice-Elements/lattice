import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.alert ??= {};
fixtures.alert['web-awesome'] = webAwesomeFixtures.alert;

export default componentLifecycle('alert', 'web-awesome', fixtures.alert['web-awesome']);
