import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.tooltip ??= {};
fixtures.tooltip['web-awesome'] = webAwesomeFixtures.tooltip;

export default componentLifecycle('tooltip', 'web-awesome', fixtures.tooltip['web-awesome']);
