const RovingFocus = {
    id: 'RovingFocus',

    get wrapsFocus() {
        return true;
    },

    canFocusItem() {
        return true;
    },

    get currentItem() {
        const item = this.state.currentItem;
        return item && this.host.contains(item) ? item : null;
    },

    get focusableItems() {
        return this.rovingItems.filter(item => this.canFocusItem(item));
    },

    setCurrentItem(current) {
        if (!current) return;
        for (const item of this.rovingItems)
            item.setAttribute('tabindex', item === current ? '0' : '-1');
        this.state.currentItem = current;
    },

    focusItem(item) {
        if (!item) return;
        this.setCurrentItem(item);
        item.focus();
    },

    focusFirstItem() {
        this.focusItem(this.focusableItems[0]);
    },

    focusLastItem() {
        this.focusItem(this.focusableItems.at(-1));
    },

    focusItemNear(item, step) {
        this.focusItem(this.itemNear(item, step));
    },

    itemNear(item, step) {
        const items = this.rovingItems;
        const start = items.indexOf(item);
        for (let offset = 1; offset <= items.length; offset++) {
            const candidate = this.itemAt(items, start + step * offset);
            if (!candidate) return null;
            if (this.canFocusItem(candidate)) return candidate;
        }
        return null;
    },

    itemAt(items, index) {
        if (this.wrapsFocus) return items.at(index % items.length);
        return index < 0 ? null : items[index] ?? null;
    },
};

export default RovingFocus;
