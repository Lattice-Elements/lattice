import IconLibrary from './core/IconLibrary.js';
import check from './core/icons/check.svg';
import circle from './core/icons/circle.svg';
import recordCircle from './core/icons/record-circle.svg';
import spinner from './core/icons/spinner.svg';

const icons = {
    check,
    circle,
    'record-circle': recordCircle,
    spinner,
    unchecked: '',
}

export default class CoreIconLibrary extends IconLibrary {
    resolveIconSVG(iconName) {
        return icons[iconName];
    }
}
