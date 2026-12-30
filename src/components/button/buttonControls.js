import ButtonControl from './ButtonControl.js';
import LinkControl from './LinkControl.js';

const BUTTON_CONTROLS = [
    LinkControl,
    ButtonControl,
];

const AUTHORED_CONTROL_TAGS = new Set(['a', 'button']);

function authoredControlOf(host) {
    for (let child = host.firstElementChild; child; child = child.nextElementSibling)
        if (AUTHORED_CONTROL_TAGS.has(child.localName)) return child;
    return null;
}

export function buttonControlFor(presenter) {
    const { host } = presenter;
    const authored = authoredControlOf(host);
    const Control = BUTTON_CONTROLS.find(Control => Control.matches(host, authored));
    return new Control(presenter, authored);
}
