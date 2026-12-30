import ButtonControl from './ButtonControl.js';
import LinkControl from './LinkControl.js';

const BUTTON_CONTROLS = [
    LinkControl,
    ButtonControl,
];

export function buttonControlFor(host) {
    return BUTTON_CONTROLS.find(Control => Control.matches(host));
}
