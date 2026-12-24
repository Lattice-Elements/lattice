const SUBMENU_POPUP_ATTRIBUTES = {
    'placement': 'right-start',
    'skidding': '-9',
    'flip': '',
    'shift': '',
    'hover-bridge': '',
    'auto-size': 'vertical',
    'auto-size-padding': '10',
};

export function createSubmenu(item, items) {
    const document = item.ownerDocument;
    const menu = document.createElement('ltc-menu');
    menu.append(...items);
    const popup = document.createElement('ltc-popup');
    for (const [name, value] of Object.entries(SUBMENU_POPUP_ATTRIBUTES))
        popup.setAttribute(name, value);
    popup.append(menu);
    popup.anchor = item;
    return { menu, popup };
}
