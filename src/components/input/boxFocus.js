const INTERACTIVE = [
    'a[href]', 'button', 'input', 'select', 'textarea', 'label', '[tabindex]',
    '[contenteditable]',
].join(', ');

function isInteractive(target, box) {
    const interactive = target.closest(INTERACTIVE);
    return interactive !== null && box.contains(interactive);
}

export function focusControlFromBox(event) {
    const { button, currentTarget: box, target } = event;
    if (button !== 0 || isInteractive(target, box)) return;
    event.preventDefault();
    box.querySelector(':scope > input').focus();
}
