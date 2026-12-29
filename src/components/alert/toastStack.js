const stacks = new WeakMap();

function createStack(document) {
    const stack = document.createElement('div');
    stack.className = 'ltc-toast-stack';
    stack.setAttribute('popover', 'manual');
    return stack;
}

function stackFor(document) {
    if (!stacks.get(document)?.isConnected) stacks.set(document, createStack(document));
    return stacks.get(document);
}

function topmostModal(document) {
    const modals = document.querySelectorAll(':modal');
    return modals[modals.length - 1] ?? null;
}

function onModalClose(event) {
    const stack = stacks.get(event.target.ownerDocument);
    if (stack?.isConnected) place(stack);
}

function place(stack) {
    const modal = topmostModal(stack.ownerDocument);
    const container = modal ?? stack.ownerDocument.body;
    if (stack.parentElement !== container) container.append(stack);
    modal?.addEventListener('close', onModalClose, { once: true });
    if (!stack.matches(':popover-open')) stack.showPopover();
}

export function addToast(alert) {
    const stack = stackFor(alert.ownerDocument);
    stack.append(alert);
    place(stack);
}

export function removeToast(alert) {
    const stack = alert.parentElement;
    if (stack !== stacks.get(alert.ownerDocument)) return;
    alert.remove();
    if (stack.childElementCount) return;
    stack.hidePopover();
    stack.remove();
}
