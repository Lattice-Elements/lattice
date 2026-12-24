import '../../src/all.js';

function press(target, key) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
}

describe('ltc-menu', () => {
    const hosts = [];

    function mount(markup) {
        const host = document.createElement('div');
        host.innerHTML = markup;
        document.body.append(host);
        hosts.push(host);
        return host.querySelector('ltc-menu');
    }

    function menuMarkup() {
        return `<ltc-menu>
            <ltc-menu-item value="cut">Cut</ltc-menu-item>
            <ltc-divider></ltc-divider>
            <ltc-menu-item value="copy" disabled>Copy</ltc-menu-item>
            <ltc-menu-item value="paste">Paste</ltc-menu-item>
        </ltc-menu>`;
    }

    function items(menu) {
        return [...menu.querySelectorAll(':scope > ltc-menu-item')];
    }

    afterEach(() => {
        for (const host of hosts.splice(0)) host.remove();
    });

    it('gives the menu and its plain items their roles', () => {
        const menu = mount(menuMarkup());

        expect(menu.getAttribute('role')).toBe('menu');
        expect(items(menu).map(item => item.getAttribute('role')))
            .toEqual(['menuitem', 'menuitem', 'menuitem']);
        expect(items(menu)[1].getAttribute('aria-disabled')).toBe('true');
    });

    it('makes only the first item tabbable', () => {
        const menu = mount(menuMarkup());

        expect(items(menu).map(item => item.getAttribute('tabindex')))
            .toEqual(['0', '-1', '-1']);
    });

    it('moves focus with the arrow, Home, and End keys and wraps around', () => {
        const menu = mount(menuMarkup());
        const [cut, copy, paste] = items(menu);
        cut.focus();

        press(cut, 'ArrowDown');
        expect(document.activeElement).toBe(copy);
        press(copy, 'End');
        expect(document.activeElement).toBe(paste);
        press(paste, 'ArrowDown');
        expect(document.activeElement).toBe(cut);
        press(cut, 'ArrowUp');
        expect(document.activeElement).toBe(paste);
        press(paste, 'Home');
        expect(document.activeElement).toBe(cut);
        expect(items(menu).map(item => item.getAttribute('tabindex')))
            .toEqual(['0', '-1', '-1']);
    });

    it('makes a clicked or focused item the tabbable one', () => {
        const menu = mount(menuMarkup());
        const [, , paste] = items(menu);

        paste.focus();

        expect(items(menu).map(item => item.getAttribute('tabindex')))
            .toEqual(['-1', '-1', '0']);
    });

    it('selects the focused item with Enter and Space', () => {
        const menu = mount(menuMarkup());
        const [cut] = items(menu);
        const selected = [];
        menu.addEventListener('ltc-select', event => selected.push(event.detail.item.value));
        cut.focus();

        const enter = press(cut, 'Enter');
        const space = press(cut, ' ');

        expect(selected).toEqual(['cut', 'cut']);
        expect(enter.defaultPrevented).toBeTrue();
        expect(space.defaultPrevented).toBeTrue();
    });

    it('does not select disabled items', () => {
        const menu = mount(menuMarkup());
        const selected = [];
        menu.addEventListener('ltc-select', event => selected.push(event.detail.item));

        items(menu)[1].click();

        expect(selected).toEqual([]);
    });

    it('leaves keys from nested menus to the nested menu', () => {
        const menu = mount(`<ltc-menu>
            <ltc-menu-item>Find
                <ltc-menu data-slot="submenu">
                    <ltc-menu-item>Find next</ltc-menu-item>
                    <ltc-menu-item>Find previous</ltc-menu-item>
                </ltc-menu>
            </ltc-menu-item>
            <ltc-menu-item>Replace</ltc-menu-item>
        </ltc-menu>`);
        const [findNext, findPrevious] = menu.querySelectorAll('ltc-menu ltc-menu ltc-menu-item');
        findNext.focus();

        press(findNext, 'ArrowDown');

        expect(document.activeElement).toBe(findPrevious);
    });

    it('keeps its roving tabindex across reconnects', () => {
        const menu = mount(menuMarkup());
        const host = menu.parentElement;
        items(menu)[2].focus();

        menu.remove();
        host.append(menu);

        expect(items(menu).map(item => item.getAttribute('tabindex')))
            .toEqual(['-1', '-1', '0']);
    });
});
