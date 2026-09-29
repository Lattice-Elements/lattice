import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures['radio-button'] ??= {};
fixtures['radio-button']['web-awesome'] = webAwesomeFixtures['radio-button'];

export default componentLifecycle('radio-button', 'web-awesome', fixtures['radio-button']['web-awesome']);
