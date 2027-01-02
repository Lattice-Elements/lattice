import '../../src/all.js';

function press(target, key) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
}

function rightClick(target, x, y) {
    const event = new PointerEvent('contextmenu', {
        bubbles: true, cancelable: true, button: 2, buttons: 2,
        clientX: x, clientY: y, pointerType: 'mouse',
    });
    target.dispatchEvent(event);
    return event;
}

function keyboardContextMenu(target) {
    const rect = target.getBoundingClientRect();
    const event = new PointerEvent('contextmenu', {
        bubbles: true, cancelable: true, button: -1, buttons: 0,
        clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2,
        pointerType: 'mouse',
    });
    target.dispatchEvent(event);
    return event;
}

function nextFrame() {
    return new Promise(resolve => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
}

describe('ltc-context-menu', () => {
    const hosts = [];

    function mount() {
        const host = document.createElement('div');
        host.innerHTML = `<div class="area" tabindex="0"
                style="margin: 40px; width: 300px; height: 200px;">Area</div>
            <button class="target" style="margin-left: 120px;">Target</button>
            <button class="outside">Outside</button>
            <ltc-context-menu>
                <ltc-menu>
                    <ltc-menu-item value="cut">Cut</ltc-menu-item>
                    <ltc-menu-item value="find">Find
                        <ltc-menu-item data-slot="submenu" value="next">Find next</ltc-menu-item>
                    </ltc-menu-item>
                    <ltc-menu-item value="paste">Paste</ltc-menu-item>
                </ltc-menu>
            </ltc-context-menu>`;
        document.body.append(host);
        hosts.push(host);
        const contextMenu = host.querySelector('ltc-context-menu');
        host.querySelector('.area').addEventListener('contextmenu', event => {
            contextMenu.show(event);
        });
        host.querySelector('.target').addEventListener('contextmenu', event => {
            contextMenu.show(event);
        });
        return contextMenu;
    }

    function parts(contextMenu) {
        const host = contextMenu.parentElement;
        return {
            area: host.querySelector('.area'),
            target: host.querySelector('.target'),
            outside: host.querySelector('.outside'),
            items: [...contextMenu.querySelectorAll('ltc-menu > ltc-menu-item')],
        };
    }

    function popupOf(contextMenu) {
        return contextMenu.querySelector(':scope > ltc-popup');
    }

    function isShown(contextMenu) {
        return Boolean(popupOf(contextMenu)
            ?.querySelector(':scope > [popover]:popover-open'));
    }

    function panelRect(contextMenu) {
        return popupOf(contextMenu).querySelector(':scope > [popover]').getBoundingClientRect();
    }

    afterEach(() => {
        for (const host of hosts.splice(0)) host.remove();
    });

    it('keeps its menu hidden and creates no popup until it opens', () => {
        const contextMenu = mount();

        expect(contextMenu.open).toBeFalse();
        expect(popupOf(contextMenu)).toBeNull();
        expect(contextMenu.querySelector('ltc-menu').getAttribute('role')).toBe('menu');
        expect(contextMenu.querySelector('ltc-menu').checkVisibility()).toBeFalse();
    });

    it('opens at the pointer on a right-click and prevents the browser menu', async () => {
        const contextMenu = mount();
        const { area, items } = parts(contextMenu);

        const event = rightClick(area, 100, 120);
        await nextFrame();

        expect(event.defaultPrevented).toBeTrue();
        expect(contextMenu.open).toBeTrue();
        expect(isShown(contextMenu)).toBeTrue();
        expect(document.activeElement).toBe(items[0]);
        const rect = panelRect(contextMenu);
        expect(Math.round(rect.left)).toBe(100);
        expect(Math.round(rect.top)).toBe(120);
    });

    it('opens below the target when opened from the keyboard', async () => {
        const contextMenu = mount();
        const { target } = parts(contextMenu);
        target.focus();

        keyboardContextMenu(target);
        await nextFrame();

        const targetRect = target.getBoundingClientRect();
        const rect = panelRect(contextMenu);
        expect(Math.round(rect.left)).toBe(Math.round(targetRect.left));
        expect(Math.round(rect.top)).toBe(Math.round(targetRect.bottom));
    });

    it('opens at a viewport position with showAt', async () => {
        const contextMenu = mount();

        contextMenu.showAt(60, 70);
        await nextFrame();

        const rect = panelRect(contextMenu);
        expect(Math.round(rect.left)).toBe(60);
        expect(Math.round(rect.top)).toBe(70);
    });

    it('moves when opened again while open', async () => {
        const contextMenu = mount();
        const { area } = parts(contextMenu);
        const shows = [];
        contextMenu.addEventListener('ltc-show', () => shows.push('show'));

        rightClick(area, 100, 120);
        rightClick(area, 150, 90);
        await nextFrame();

        expect(shows).toEqual(['show']);
        expect(Math.round(panelRect(contextMenu).left)).toBe(150);
    });

    it('emits ltc-show and ltc-hide', () => {
        const contextMenu = mount();
        const events = [];
        contextMenu.addEventListener('ltc-show', () => events.push('show'));
        contextMenu.addEventListener('ltc-hide', () => events.push('hide'));

        contextMenu.showAt(10, 10);
        contextMenu.hide();
        contextMenu.hide();

        expect(events).toEqual(['show', 'hide']);
    });

    it('closes on Escape and returns focus to where it was', () => {
        const contextMenu = mount();
        const { target, items } = parts(contextMenu);
        target.focus();
        keyboardContextMenu(target);

        const event = press(items[0], 'Escape');

        expect(event.defaultPrevented).toBeTrue();
        expect(contextMenu.open).toBeFalse();
        expect(document.activeElement).toBe(target);
    });

    it('closes on selection and returns focus to where it was', () => {
        const contextMenu = mount();
        const { target, items } = parts(contextMenu);
        const selected = [];
        contextMenu.addEventListener('ltc-select', event => selected.push(event.detail.item.value));
        target.focus();
        keyboardContextMenu(target);

        items[2].click();

        expect(selected).toEqual(['paste']);
        expect(contextMenu.open).toBeFalse();
        expect(document.activeElement).toBe(target);
    });

    it('closes a submenu with Escape before closing itself', () => {
        const contextMenu = mount();
        const { area, items } = parts(contextMenu);
        rightClick(area, 100, 120);
        const find = items[1];
        find.focus();
        press(find, 'ArrowRight');

        press(document.activeElement, 'Escape');

        expect(find.submenuOpen).toBeFalse();
        expect(contextMenu.open).toBeTrue();
        expect(document.activeElement).toBe(find);
    });

    it('closes open submenus when it closes', () => {
        const contextMenu = mount();
        const { area, items } = parts(contextMenu);
        rightClick(area, 100, 120);
        items[1].showSubmenu();

        contextMenu.hide();

        expect(items[1].submenuOpen).toBeFalse();
    });

    it('closes on a pointer press outside without moving focus', () => {
        const contextMenu = mount();
        const { area, outside, items } = parts(contextMenu);
        rightClick(area, 100, 120);
        expect(document.activeElement).toBe(items[0]);

        items[0].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
        expect(contextMenu.open).toBeTrue();

        outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
        expect(contextMenu.open).toBeFalse();
    });

    it('closes when focus leaves it', () => {
        const contextMenu = mount();
        const { area, outside } = parts(contextMenu);
        rightClick(area, 100, 120);

        outside.focus();

        expect(contextMenu.open).toBeFalse();
    });

    it('keeps right-clicks inside the menu from reopening it elsewhere', () => {
        const contextMenu = mount();
        const { area, items } = parts(contextMenu);
        let reopened = 0;
        area.parentElement.addEventListener('contextmenu', () => reopened++);
        rightClick(area, 100, 120);
        reopened = 0;

        const event = rightClick(items[0], 110, 130);

        expect(event.defaultPrevented).toBeTrue();
        expect(reopened).toBe(0);
    });

    it('closes and stops listening when disconnected', () => {
        const contextMenu = mount();
        const { area } = parts(contextMenu);
        const parent = contextMenu.parentElement;
        rightClick(area, 100, 120);

        contextMenu.remove();
        expect(contextMenu.open).toBeFalse();

        parent.append(contextMenu);
        contextMenu.showAt(10, 10);
        expect(contextMenu.open).toBeTrue();
        expect(contextMenu.querySelectorAll(':scope > ltc-popup')).toHaveSize(1);
    });

    it('shows a menu the app provisions before opening', () => {
        const contextMenu = mount();
        const { area } = parts(contextMenu);

        contextMenu.querySelector('ltc-menu').provision({
            items: [{ label: 'Rename' }, { label: 'Delete' }],
            render(element, item) { element.textContent = item.label; },
        });
        rightClick(area, 100, 120);

        expect(document.activeElement.textContent.trim()).toBe('Rename');
    });
});
