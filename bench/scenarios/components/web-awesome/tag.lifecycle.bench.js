import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.tag ??= {};
fixtures.tag['web-awesome'] = webAwesomeFixtures.tag;

export default componentLifecycle('tag', 'web-awesome', fixtures.tag['web-awesome']);
