import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { installUi5Fixtures } from '../../../support/component-fixtures-ui5.js';

installUi5Fixtures();
export default componentLifecycle('switch', 'ui5', fixtures.switch.ui5);
