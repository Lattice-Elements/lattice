const locks = new WeakMap();

function hasScrollbar(root) {
    return root.ownerDocument.defaultView.innerWidth > root.clientWidth;
}

function lockRoot(root) {
    const lock = {
        owners: new Set(),
        overflow: root.style.overflow,
        scrollbarGutter: root.style.scrollbarGutter,
    };
    if (hasScrollbar(root)) root.style.scrollbarGutter = 'stable';
    root.style.overflow = 'hidden';
    locks.set(root, lock);
    return lock;
}

function unlockRoot(root, lock) {
    root.style.overflow = lock.overflow;
    root.style.scrollbarGutter = lock.scrollbarGutter;
    locks.delete(root);
}

export function lockScrolling(owner) {
    const root = owner.ownerDocument.documentElement;
    const lock = locks.get(root) ?? lockRoot(root);
    lock.owners.add(owner);
}

export function unlockScrolling(owner) {
    const root = owner.ownerDocument.documentElement;
    const lock = locks.get(root);
    if (!lock?.owners.delete(owner) || lock.owners.size) return;
    unlockRoot(root, lock);
}
