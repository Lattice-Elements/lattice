import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.textarea ??= {};
fixtures.textarea['web-awesome'] = webAwesomeFixtures.textarea;

export default componentLifecycle('textarea', 'web-awesome', fixtures.textarea['web-awesome']);
