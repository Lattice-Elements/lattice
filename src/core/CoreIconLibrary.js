import IconLibrary from './IconLibrary.js';
import arrowUp from './icons/arrow-up.svg';
import caret from './icons/caret.svg';
import check from './icons/check.svg';
import chevronRight from './icons/chevron-right.svg';
import circle from './icons/circle.svg';
import close from './icons/close.svg';
import indeterminate from './icons/indeterminate.svg';
import recordCircle from './icons/record-circle.svg';
import spinner from './icons/spinner.svg';

const icons = {
    'arrow-up': arrowUp,
    caret,
    check,
    'chevron-right': chevronRight,
    circle,
    close,
    indeterminate,
    'record-circle': recordCircle,
    spinner,
    unchecked: '',
};

export default class CoreIconLibrary extends IconLibrary {
    resolveIconSVG(iconName) {
        return icons[iconName];
    }
}
