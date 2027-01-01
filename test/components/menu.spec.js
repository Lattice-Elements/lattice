import '../../src/all.js';
import geometryStyles from '../../src/theme/geometry.css';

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

    describe('submenus', () => {
        function nestedMarkup() {
            return `<ltc-menu>
                <ltc-menu-item value="find">Find
                    <ltc-menu-item data-slot="submenu" value="next">Find next</ltc-menu-item>
                    <ltc-menu-item data-slot="submenu" value="previous">Find previous</ltc-menu-item>
                </ltc-menu-item>
                <ltc-menu-item value="replace">Replace</ltc-menu-item>
            </ltc-menu>`;
        }

        function parts(menu) {
            const [find, replace] = items(menu);
            const [next, previous] = find.querySelectorAll(':scope > [data-slot="submenu"]');
            return { find, replace, next, previous };
        }

        function isShown(item) {
            return item.matches('[aria-expanded="true"]')
                && Boolean(item.querySelector(':scope > ltc-popup > [popover]:popover-open'));
        }

        it('announces a submenu and creates its popup only when opened', () => {
            const menu = mount(nestedMarkup());
            const { find, replace } = parts(menu);

            expect(find.hasSubmenu).toBeTrue();
            expect(replace.hasSubmenu).toBeFalse();
            expect(find.getAttribute('aria-haspopup')).toBe('menu');
            expect(find.getAttribute('aria-expanded')).toBe('false');
            expect(find.querySelector('ltc-popup')).toBeNull();

            find.showSubmenu();

            expect(isShown(find)).toBeTrue();
            find.hideSubmenu();
            expect(isShown(find)).toBeFalse();
        });

        it('opens with ArrowRight and closes with ArrowLeft', () => {
            const menu = mount(nestedMarkup());
            const { find, next } = parts(menu);
            find.focus();

            press(find, 'ArrowRight');
            expect(isShown(find)).toBeTrue();
            expect(document.activeElement).toBe(next);

            press(next, 'ArrowLeft');
            expect(isShown(find)).toBeFalse();
            expect(document.activeElement).toBe(find);
        });

        it('closes a submenu with Escape and claims the key', () => {
            const menu = mount(nestedMarkup());
            const { find, next } = parts(menu);
            press(find, 'ArrowRight');

            const event = press(next, 'Escape');

            expect(event.defaultPrevented).toBeTrue();
            expect(isShown(find)).toBeFalse();
            expect(document.activeElement).toBe(find);
        });

        it('leaves unclaimed ArrowRight, ArrowLeft, and Escape to its ancestors', () => {
            const menu = mount(nestedMarkup());
            const { replace } = parts(menu);
            replace.focus();

            expect(press(replace, 'ArrowRight').defaultPrevented).toBeFalse();
            expect(press(replace, 'ArrowLeft').defaultPrevented).toBeFalse();
            expect(press(replace, 'Escape').defaultPrevented).toBeFalse();
        });

        it('opens with Enter instead of selecting', () => {
            const menu = mount(nestedMarkup());
            const { find, next } = parts(menu);
            const selected = [];
            menu.addEventListener('ltc-select', event => selected.push(event.detail.item.value));
            find.focus();

            press(find, 'Enter');

            expect(selected).toEqual([]);
            expect(document.activeElement).toBe(next);
        });

        it('leaves keys from the submenu to the submenu', () => {
            const menu = mount(nestedMarkup());
            const { find, next, previous } = parts(menu);
            press(find, 'ArrowRight');

            press(next, 'ArrowDown');

            expect(document.activeElement).toBe(previous);
            expect(isShown(find)).toBeTrue();
        });

        it('toggles on click and selects items inside it once', () => {
            const menu = mount(nestedMarkup());
            const { find, next } = parts(menu);
            const selected = [];
            menu.addEventListener('ltc-select', event => selected.push(event.detail.item.value));

            find.click();
            expect(isShown(find)).toBeTrue();
            next.click();

            expect(selected).toEqual(['next']);
            expect(isShown(find)).toBeTrue();
        });

        it('opens on hover and closes when a sibling is hovered', () => {
            const menu = mount(nestedMarkup());
            const { find, replace, next } = parts(menu);

            find.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
            expect(isShown(find)).toBeTrue();
            next.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
            expect(isShown(find)).toBeTrue();
            replace.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
            expect(isShown(find)).toBeFalse();
        });
    });

    describe('type to select', () => {
        it('focuses the next item whose label starts with the typed text', () => {
            const menu = mount(`<ltc-menu>
                <ltc-menu-item>Apple</ltc-menu-item>
                <ltc-menu-item>Banana <kbd data-slot="suffix">B</kbd></ltc-menu-item>
                <ltc-menu-item>Blueberry</ltc-menu-item>
                <ltc-menu-item>Cherry</ltc-menu-item>
            </ltc-menu>`);
            const [apple, banana, blueberry, cherry] = items(menu);
            apple.focus();

            press(apple, 'b');
            expect(document.activeElement).toBe(banana);
            press(banana, 'l');
            expect(document.activeElement).toBe(blueberry);
            press(blueberry, 'x');
            expect(document.activeElement).toBe(blueberry);
            expect(cherry.tabIndex).toBe(-1);
        });

        it('keeps the focused item while typed text still matches it', () => {
            const menu = mount(`<ltc-menu>
                <ltc-menu-item>Banana</ltc-menu-item>
                <ltc-menu-item>Bamboo</ltc-menu-item>
                <ltc-menu-item>Bay</ltc-menu-item>
            </ltc-menu>`);
            const [banana, bamboo] = items(menu);
            banana.focus();

            press(banana, 'b');
            expect(document.activeElement).toBe(bamboo);
            press(bamboo, 'a');
            press(bamboo, 'm');
            expect(document.activeElement).toBe(bamboo);
        });
    });

    it('draws check marks without extra elements', () => {
        const menu = mount(`<ltc-menu>
            <ltc-menu-item type="checkbox" checked>Wrap</ltc-menu-item>
            <ltc-menu-item type="radio" checked>Left</ltc-menu-item>
        </ltc-menu>`);
        const [checkbox, radio] = items(menu);

        expect(checkbox.querySelector('ltc-icon')).toBeNull();
        expect(getComputedStyle(checkbox, '::before').maskImage).toContain('svg');
        expect(getComputedStyle(radio, '::before').maskImage).toContain('svg');
        expect(checkbox.getAttribute('aria-checked')).toBe('true');

        checkbox.click();
        expect(checkbox.getAttribute('aria-checked')).toBe('false');
        expect(getComputedStyle(checkbox, '::before').content).toBe('none');
    });

    it('aligns labels of items with and without a prefix', () => {
        const menu = mount(`<style>${geometryStyles}</style>
        <ltc-menu style="--ltc-menu-prefix-size: 24px">
            <ltc-menu-item><i data-slot="prefix" style="width: 24px"></i>Dark</ltc-menu-item>
            <ltc-menu-item><i data-slot="prefix" style="width: 10px"></i>Light</ltc-menu-item>
            <ltc-menu-item>System</ltc-menu-item>
        </ltc-menu>`);
        const starts = items(menu).map(item =>
            item.querySelector('[data-slot="body"]').getBoundingClientRect().left);

        expect(starts[1]).toBeCloseTo(starts[0], 1);
        expect(starts[2]).toBeCloseTo(starts[0], 1);
    });

    it('does not indent labels when no item has a prefix', () => {
        const menu = mount('<ltc-menu><ltc-menu-item>System</ltc-menu-item></ltc-menu>');
        const body = items(menu)[0].querySelector('[data-slot="body"]');

        expect(getComputedStyle(body).marginInlineStart).toBe('0px');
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

    describe('provision', () => {
        const DIVIDER = { divider: true };

        function provisionData(items) {
            return {
                items,
                render(element, item) {
                    element.value = item.id;
                    element.textContent = item.name;
                },
                isDivider: item => item.divider,
            };
        }

        it('replaces its items with ones rendered from data, including dividers', () => {
            const menu = mount(menuMarkup());

            menu.provision(provisionData([
                { id: 'undo', name: 'Undo' }, DIVIDER, { id: 'redo', name: 'Redo' },
            ]));

            expect([...menu.children].map(child => child.localName))
                .toEqual(['ltc-menu-item', 'ltc-divider', 'ltc-menu-item']);
            expect(items(menu).map(item => item.value)).toEqual(['undo', 'redo']);
            expect(items(menu).map(item => item.getAttribute('tabindex')))
                .toEqual(['0', '-1']);
        });

        it('creates submenu items from nested data only when the submenu opens', () => {
            const menu = mount('<ltc-menu></ltc-menu>');
            let resolved = 0;
            menu.provision(provisionData([{
                id: 'find',
                name: 'Find',
                items: () => {
                    resolved++;
                    return [{ id: 'next', name: 'Find next' }];
                },
            }]));
            const [find] = items(menu);

            expect(find.hasSubmenu).toBeTrue();
            expect(find.getAttribute('aria-haspopup')).toBe('menu');
            expect(find.querySelector('ltc-menu-item')).toBeNull();
            expect(resolved).toBe(0);

            find.showSubmenu();

            expect(resolved).toBe(1);
            expect(find.submenu.querySelector('ltc-menu-item').value).toBe('next');
            expect(find.getTextLabel()).toBe('Find');
        });
    });
});
