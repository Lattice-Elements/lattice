import { writeAttribute } from '../core/shared.js';

export const EXPAND_ICON_SLOTS = ['expand-icon', 'collapse-icon'];

const NO_ICONS = [];

const EXPAND_ICON_SELECTOR = [
    ...EXPAND_ICON_SLOTS.map(key => `:scope > [data-slot="${key}"]`),
    ':scope > .ltc-chevron',
].join(', ');

const IconSlots = {
    id: 'IconSlots',

    attachIcon(key, nodes) {
        if (!nodes.length) return;
        for (const node of nodes) node.remove();
        this.state.slottedIcons ??= {};
        this.state.slottedIcons[key] = nodes;
    },

    slottedIcon(key) {
        return this.state.slottedIcons?.[key] ?? NO_ICONS;
    },

    hasSlottedIcon(key) {
        return this.slottedIcon(key).length > 0;
    },

    placeSlottedIcon(container, key) {
        const icons = this.slottedIcon(key);
        container.append(...icons);
        container.toggleAttribute('data-custom-icon', icons.length > 0);
    },

    adoptExpandIcons(container) {
        const icons = [...container.querySelectorAll(EXPAND_ICON_SELECTOR)];
        return icons.length ? icons : null;
    },

    iconsFor(keys, createDefault) {
        const icons = keys.flatMap(key => this.slottedIcon(key));
        const missing = keys.filter(key => !this.hasSlottedIcon(key));
        if (!missing.length) return icons;
        const fallback = createDefault.call(this);
        writeAttribute(fallback, 'data-slot', missing.length === 1 ? missing[0] : null);
        return [...icons, fallback];
    },
};

export default IconSlots;
