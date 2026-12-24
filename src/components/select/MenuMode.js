import { closestMenuItem, isMenuItem, menuItemsOf } from '../menu/menuItems.js';
import SelectMode from './SelectMode.js';

const OPENING_KEYS = new Set(['ArrowDown', 'ArrowUp', 'Enter', ' ']);
const PATH_SEPARATOR = ' / ';

export default class MenuMode extends SelectMode {
    static matches(nodes) {
        return nodes.some(isMenuItem);
    }

    get popupKind() {
        return 'menu';
    }

    get triggerRole() {
        return 'button';
    }

    get choices() {
        const items = this.list.querySelectorAll('ltc-menu-item');
        return [...items].filter(item => !item.querySelector('ltc-menu-item'));
    }

    createList() {
        return this.select.host.ownerDocument.createElement('ltc-menu');
    }

    applySelection(values) {
        for (const item of this.choices)
            item.checked = values.includes(item.value ?? '');
    }

    labelOf(item) {
        const labels = [];
        for (let node = item; node; node = closestMenuItem(node.parentElement))
            labels.unshift(node.getTextLabel());
        return labels.join(PATH_SEPARATOR);
    }

    closed() {
        for (const item of menuItemsOf(this.list)) item.hideSubmenu?.();
    }

    openFromKeyboard() {
        super.openFromKeyboard();
        menuItemsOf(this.list)[0]?.focus();
    }

    handleTriggerKey(event) {
        if (!OPENING_KEYS.has(event.key)) return;
        event.preventDefault();
        this.openFromKeyboard();
    }
}
