import register from '../../src/core/register.js';
import * as components from '../../src/components.js';
import { registerIconLibrary } from '../../src/core/iconLibraryRegistry.js';
import UrlIconLibrary from '../../src/core/UrlIconLibrary.js';

registerIconLibrary('default', new UrlIconLibrary(name => `./assets/icons/${name}.svg`));
register(...Object.values(components));
