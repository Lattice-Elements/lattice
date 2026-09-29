import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.select ??= {};
fixtures.select['web-awesome'] = webAwesomeFixtures.select;

export default componentLifecycle('select', 'web-awesome', fixtures.select['web-awesome']);
