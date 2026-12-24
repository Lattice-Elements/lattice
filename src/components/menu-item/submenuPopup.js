const SUBMENU_POPUP_ATTRIBUTES = {
    'placement': 'right-start',
    'skidding': '-9',
    'flip': '',
    'shift': '',
    'hover-bridge': '',
    'auto-size': 'vertical',
    'auto-size-padding': '10',
};

export function createSubmenuPopup(item, submenu) {
    const popup = item.ownerDocument.createElement('ltc-popup');
    for (const [name, value] of Object.entries(SUBMENU_POPUP_ATTRIBUTES))
        popup.setAttribute(name, value);
    popup.append(submenu);
    popup.anchor = item;
    return popup;
}
