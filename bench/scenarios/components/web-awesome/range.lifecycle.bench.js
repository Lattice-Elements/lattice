import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.range ??= {};
fixtures.range['web-awesome'] = webAwesomeFixtures.range;

export default componentLifecycle('range', 'web-awesome', fixtures.range['web-awesome']);
