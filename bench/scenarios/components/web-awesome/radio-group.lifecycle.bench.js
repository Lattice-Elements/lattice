import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures['radio-group'] ??= {};
fixtures['radio-group']['web-awesome'] = webAwesomeFixtures['radio-group'];

export default componentLifecycle('radio-group', 'web-awesome', fixtures['radio-group']['web-awesome']);
