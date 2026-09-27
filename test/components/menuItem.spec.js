import '../../src/components.js';

describe('ltc-menu-item', () => {
    let hosts;

    beforeEach(() => {
        hosts = [];
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
    });

    function mountItem(attrs = {}) {
        const menu = document.createElement('ltc-menu');
        const item = document.createElement('ltc-menu-item');
        for (const [key, value] of Object.entries(attrs))
            item.setAttribute(key, value);
        item.textContent = 'Option';
        menu.append(item);
        document.body.append(menu);
        hosts.push(menu);
        return { item, menu };
    }

    it('emits the selected item in the bubbling ltc-select detail', () => {
        const { item, menu } = mountItem({ type: 'checkbox', value: 'option' });
        let event;
        menu.addEventListener('ltc-select', emitted => { event = emitted; });

        item.click();

        expect(event).toBeDefined();
        expect(event.detail).toEqual({ item });
        expect(event.detail.item.checked).toBeTrue();
    });
});
