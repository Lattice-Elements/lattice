import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.popup ??= {};
fixtures.popup['web-awesome'] = webAwesomeFixtures.popup;

export default componentLifecycle('popup', 'web-awesome', fixtures.popup['web-awesome']);
