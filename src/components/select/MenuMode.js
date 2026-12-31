import { hasItems } from '../../core/provision.js';
import { closestMenuItem, isMenuItem, menuItemsOf } from '../menu/menuItems.js';
import SelectMode from './SelectMode.js';

function parentMenuItem(item) {
    return closestMenuItem(item.parentElement);
}

function menuItemAncestors(item) {
    const ancestors = [];
    for (let parent = parentMenuItem(item); parent; parent = parentMenuItem(parent))
        ancestors.push(parent);
    return ancestors;
}

function isLeaf(item) {
    return !item.hasSubmenu && !item.querySelector('ltc-menu-item');
}

const OPENING_KEYS = new Set(['ArrowDown', 'ArrowUp', 'Enter', ' ']);
const PATH_SEPARATOR = ' / ';

export default class MenuMode extends SelectMode {
    static matches(nodes) {
        return nodes.some(isMenuItem);
    }

    static matchesItems(items) {
        return items.some(item => hasItems(item.items));
    }

    get popupKind() {
        return 'menu';
    }

    get triggerRole() {
        return 'button';
    }

    get choices() {
        const items = this.list.querySelectorAll('ltc-menu-item');
        return [...items].filter(isLeaf);
    }

    get selectedChoices() {
        this.createSubmenusHolding(this.select.state.values);
        return super.selectedChoices;
    }

    createSubmenusHolding(values) {
        let parents = menuItemsOf(this.list).filter(item => item.hasSubmenu);
        while (parents.length && !this.holdsAll(values)) {
            parents = parents.flatMap(parent => menuItemsOf(parent.submenu))
                .filter(item => item.hasSubmenu);
        }
    }

    holdsAll(values) {
        const held = new Set(this.choices.map(item => item.value ?? ''));
        return values.every(value => held.has(value));
    }

    provision(provision) {
        this.list.provision(provision);
    }

    createList() {
        return this.select.host.ownerDocument.createElement('ltc-menu');
    }

    applySelection(values) {
        this.createSubmenusHolding(values);
        const choices = this.choices;
        const checked = choices.filter(item => values.includes(item.value ?? ''));
        for (const item of choices) item.checked = checked.includes(item);
        this.markCheckedPaths(checked);
        return checked;
    }

    markCheckedPaths(checked) {
        const holding = new Set(checked.flatMap(menuItemAncestors));
        for (const item of this.list.querySelectorAll('ltc-menu-item'))
            item.toggleAttribute('data-holds-checked', holding.has(item));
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
