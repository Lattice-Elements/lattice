import { componentLifecycle } from '../../../support/component-lifecycle.js';
import { fixtures } from '../../../support/component-fixtures.js';
import { installUi5Fixtures } from '../../../support/component-fixtures-ui5.js';

installUi5Fixtures();
export default componentLifecycle('tree-item', 'ui5', fixtures['tree-item'].ui5);
