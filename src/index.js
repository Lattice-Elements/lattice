import { registerIconLibrary } from './core/iconLibraryRegistry.js';
import { setStylesheetUrl } from './core/config.js';
import IconLibrary from './core/IconLibrary.js';
import components from './components.js';
import presenters from './presenters.js';
import CoreIconLibrary from './CoreIconLibrary.js';

registerIconLibrary('core', CoreIconLibrary);

export {
    components,
    presenters,
    IconLibrary,
    registerIconLibrary,
    setStylesheetUrl
};
