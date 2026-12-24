import '../../src/all.js';

export function treeMarkup(count, nested = false) {
    let items = '';
    for (let index = 0; index < count; index++) {
        items = nested
            ? `<ltc-tree-item expanded>Item ${index}${items}</ltc-tree-item>`
            : `${items}<ltc-tree-item>Item ${index}</ltc-tree-item>`;
    }
    return `<ltc-tree>${items}</ltc-tree>`;
}

function iconLoaded(icon) {
    return new Promise((resolve, reject) => {
        icon.addEventListener('ltc-load', resolve, { once: true });
        icon.addEventListener('ltc-error', () => reject(new Error('Tree icon failed to load')), { once: true });
    });
}

export async function treeReady(element) {
    const pending = [...element.querySelectorAll('ltc-icon')]
        .filter(icon => !icon.querySelector('svg'))
        .map(iconLoaded);
    await Promise.all(pending);
}
