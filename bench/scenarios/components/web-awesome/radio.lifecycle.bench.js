import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.radio ??= {};
fixtures.radio['web-awesome'] = webAwesomeFixtures.radio;

export default componentLifecycle('radio', 'web-awesome', fixtures.radio['web-awesome']);
