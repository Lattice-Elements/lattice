import { hasItems, resolveItems } from '../../core/provision.js';

function resolvesOnOpen(items) {
    return typeof items === 'function';
}

function createButton(document, provision, item) {
    const button = document.createElement('ltc-button');
    provision.render(button, item);
    return button;
}

function createMenu(document, provision, item, menus) {
    const dropdown = document.createElement('ltc-dropdown');
    const trigger = createButton(document, provision, item);
    trigger.dataset.slot = 'trigger';
    const menu = document.createElement('ltc-menu');
    const menuProvision = { ...provision, items: item.items };
    if (!resolvesOnOpen(item.items)) menu.provision(menuProvision);
    dropdown.append(trigger, menu);
    menus.set(dropdown, { menu, provision: menuProvision });
    return dropdown;
}

export function refreshMenu(entry) {
    if (!entry || !resolvesOnOpen(entry.provision.items)) return;
    entry.menu.provision(entry.provision);
}

export function provisionMenuBar(document, provision) {
    const menus = new Map();
    const nodes = [];
    for (const item of resolveItems(provision.items)) {
        nodes.push(hasItems(item.items)
            ? createMenu(document, provision, item, menus)
            : createButton(document, provision, item));
    }
    return { nodes, menus };
}
