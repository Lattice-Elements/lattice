import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.option ??= {};
fixtures.option['web-awesome'] = webAwesomeFixtures.option;

export default componentLifecycle('option', 'web-awesome', fixtures.option['web-awesome']);
