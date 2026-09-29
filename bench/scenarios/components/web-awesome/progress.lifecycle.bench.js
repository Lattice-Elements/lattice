import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { webAwesomeFixtures } from '../../../support/component-fixtures-web-awesome.js';

fixtures.progress ??= {};
fixtures.progress['web-awesome'] = webAwesomeFixtures.progress;

export default componentLifecycle('progress', 'web-awesome', fixtures.progress['web-awesome']);
