const TRIGGER = ':scope > [data-slot="trigger"]';

function isComponent(element, marker) {
    return Boolean(customElements.get(element.localName)?.[marker]);
}

export function isDropdown(element) {
    return isComponent(element, 'isDropdown');
}

export function barItemOf(child) {
    if (isComponent(child, 'isButton')) return child;
    if (!isDropdown(child)) return null;
    return child.querySelector(TRIGGER);
}

export function dropdownOf(item) {
    const parent = item.parentElement;
    return parent && isDropdown(parent) ? parent : null;
}

export function menuOf(dropdown) {
    return dropdown.querySelector('[role="menu"]');
}

export function prepareItem(item) {
    customElements.upgrade(item);
    item.role = 'menuitem';
}
