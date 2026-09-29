import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.dialog ??= {};
fixtures.dialog['web-awesome'] = webAwesomeFixtures.dialog;

export default componentLifecycle('dialog', 'web-awesome', fixtures.dialog['web-awesome']);
