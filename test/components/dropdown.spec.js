import '../../src/all.js';
import LatticeComponent from '../../src/core/LatticeComponent.js';
import ButtonPresenter from '../../src/components/button/ButtonPresenter.js';
import DropdownPresenter from '../../src/components/dropdown/DropdownPresenter.js';

function press(target, key) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
}

function next(element, type) {
    return new Promise(resolve => {
        element.addEventListener(type, resolve, { once: true });
    });
}

describe('ltc-dropdown', () => {
    const hosts = [];

    function mount(attributes = '', panel = defaultMenu()) {
        const host = document.createElement('div');
        host.innerHTML = `<ltc-dropdown ${attributes}>
            <ltc-button data-slot="trigger" caret>Edit</ltc-button>
            ${panel}
        </ltc-dropdown>
        <button class="outside">Outside</button>`;
        document.body.append(host);
        hosts.push(host);
        return host.querySelector('ltc-dropdown');
    }

    function defaultMenu() {
        return `<ltc-menu>
            <ltc-menu-item value="cut">Cut</ltc-menu-item>
            <ltc-menu-item value="copy">Copy</ltc-menu-item>
            <ltc-menu-item type="checkbox" value="autosave">Autosave</ltc-menu-item>
        </ltc-menu>`;
    }

    function popupOf(dropdown) {
        return dropdown.querySelector(':scope > ltc-popup');
    }

    function surfaceOf(dropdown) {
        return popupOf(dropdown).querySelector(':scope > [popover]');
    }

    function isOpen(dropdown) {
        return surfaceOf(dropdown).matches(':popover-open');
    }

    function triggerButton(dropdown) {
        return dropdown.querySelector('[data-slot="trigger"] > button');
    }

    function items(dropdown) {
        return [...dropdown.querySelectorAll('ltc-menu > ltc-menu-item')];
    }

    afterEach(() => {
        for (const host of hosts.splice(0)) host.remove();
    });

    describe('properties', () => {
        it('exposes Shoelace-compatible defaults with a min-width sync', () => {
            const dropdown = mount();

            expect(dropdown.open).toBeFalse();
            expect(dropdown.placement).toBe('bottom-start');
            expect(dropdown.disabled).toBeFalse();
            expect(dropdown.stayOpenOnSelect).toBeFalse();
            expect(dropdown.distance).toBe(0);
            expect(dropdown.skidding).toBe(0);
            expect(dropdown.sync).toBe('min-width');
        });

        it('reflects properties to attributes', () => {
            const dropdown = mount();

            dropdown.open = true;
            dropdown.stayOpenOnSelect = true;
            dropdown.placement = 'top-end';

            expect(dropdown.hasAttribute('open')).toBeTrue();
            expect(dropdown.hasAttribute('stay-open-on-select')).toBeTrue();
            expect(dropdown.getAttribute('placement')).toBe('top-end');
        });

        it('forwards positioning to its popup', () => {
            const dropdown = mount('placement="top-end" distance="8" skidding="4"');
            dropdown.show();
            const popup = popupOf(dropdown);

            expect(popup.placement).toBe('top-end');
            expect(popup.distance).toBe(8);
            expect(popup.skidding).toBe(4);
            expect(popup.sync).toBe('min-width');
            expect(popup.flip).toBeTrue();
            expect(popup.shift).toBeTrue();
            expect(popup.autoSize).toBe('vertical');

            dropdown.sync = 'none';
            dropdown.distance = 2;
            expect(popup.sync).toBe('none');
            expect(popup.distance).toBe(2);
        });

        it('replays properties assigned before upgrade', () => {
            const element = document.createElement('ltc-dropdown-replay');
            element.placement = 'right';
            element.open = true;
            element.innerHTML = '<button data-slot="trigger">Trigger</button><p>Panel</p>';
            const host = document.createElement('div');
            host.append(element);
            document.body.append(host);
            hosts.push(host);

            class Replayed extends LatticeComponent.present(DropdownPresenter) {
                static defaultTagName = 'ltc-dropdown';
            }
            customElements.define('ltc-dropdown-replay', Replayed);

            expect(element.placement).toBe('right');
            expect(element.open).toBeTrue();
            expect(isOpen(element)).toBeTrue();
        });
    });

    describe('structure', () => {
        it('keeps its panel hidden and creates no popup until it first opens', () => {
            const dropdown = mount();
            const menu = dropdown.querySelector('ltc-menu');

            expect(popupOf(dropdown)).toBeNull();
            expect(menu.checkVisibility()).toBeFalse();
            expect(menu.querySelector('ltc-menu-item').getAttribute('role')).toBe('menuitem');

            dropdown.show();

            expect(surfaceOf(dropdown).contains(menu)).toBeTrue();
            expect(menu.checkVisibility()).toBeTrue();
            expect(dropdown.querySelectorAll(':scope > div[hidden]').length).toBe(0);
        });

        it('keeps the trigger in place and moves the panel into the popup', () => {
            const dropdown = mount();
            dropdown.show();
            const trigger = dropdown.querySelector(':scope > [data-slot="trigger"]');

            expect(trigger).not.toBeNull();
            expect(popupOf(dropdown).anchor).toBe(trigger);
            expect(surfaceOf(dropdown).querySelector('ltc-menu')).not.toBeNull();
        });

        it('builds once across reconnects', () => {
            const dropdown = mount();
            const parent = dropdown.parentElement;

            dropdown.remove();
            parent.prepend(dropdown);
            dropdown.show();
            dropdown.remove();
            parent.prepend(dropdown);

            expect(dropdown.querySelectorAll('ltc-popup').length).toBe(1);
            expect(dropdown.querySelectorAll('[data-slot="trigger"]').length).toBe(1);
        });
    });

    describe('opening and closing', () => {
        it('toggles when the trigger is clicked and maintains aria-expanded', () => {
            const dropdown = mount();
            const button = triggerButton(dropdown);

            expect(button.getAttribute('aria-haspopup')).toBe('true');
            expect(button.getAttribute('aria-expanded')).toBe('false');

            button.click();
            expect(dropdown.open).toBeTrue();
            expect(isOpen(dropdown)).toBeTrue();
            expect(button.getAttribute('aria-expanded')).toBe('true');

            button.click();
            expect(dropdown.open).toBeFalse();
            expect(isOpen(dropdown)).toBeFalse();
            expect(button.getAttribute('aria-expanded')).toBe('false');
        });

        it('gives the trigger its expanded styling only while open', () => {
            const dropdown = mount();
            const button = triggerButton(dropdown);
            dropdown.style.setProperty('--ltc-color-neutral-0', 'rgb(1, 1, 1)');
            dropdown.style.setProperty('--ltc-color-primary-50', 'rgb(2, 2, 2)');
            const background = () => getComputedStyle(button).backgroundColor;

            expect(background()).toBe('rgb(1, 1, 1)');
            dropdown.show();
            expect(background()).toBe('rgb(2, 2, 2)');
            dropdown.hide();
            expect(background()).toBe('rgb(1, 1, 1)');
        });

        it('maintains aria-expanded on a trigger that upgrades after the dropdown', () => {
            const host = mount().parentElement;
            host.innerHTML = `<ltc-dropdown>
                <ltc-late-trigger data-slot="trigger">Edit</ltc-late-trigger>
                <p>Panel</p>
            </ltc-dropdown>`;
            const late = host.firstElementChild;

            class LateTrigger extends LatticeComponent.present(ButtonPresenter) {
                static defaultTagName = 'ltc-button';
            }
            customElements.define('ltc-late-trigger', LateTrigger);

            const button = triggerButton(late);
            expect(button.getAttribute('aria-haspopup')).toBe('true');
            expect(button.getAttribute('aria-expanded')).toBe('false');
            late.show();
            expect(button.getAttribute('aria-expanded')).toBe('true');
        });

        it('emits ltc-show and ltc-hide', () => {
            const dropdown = mount();
            const events = [];
            dropdown.addEventListener('ltc-show', () => events.push('show'));
            dropdown.addEventListener('ltc-hide', () => events.push('hide'));

            dropdown.show();
            dropdown.hide();

            expect(events).toEqual(['show', 'hide']);
        });

        it('does not open while disabled and closes when disabled', () => {
            const dropdown = mount('disabled');

            dropdown.show();
            expect(dropdown.open).toBeFalse();

            dropdown.disabled = false;
            dropdown.show();
            dropdown.disabled = true;
            expect(dropdown.open).toBeFalse();
            expect(isOpen(dropdown)).toBeFalse();
        });

        it('closes on a pointerdown outside but not inside', () => {
            const dropdown = mount('open');
            const inside = items(dropdown)[0];
            const outside = dropdown.parentElement.querySelector('.outside');

            inside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
            expect(dropdown.open).toBeTrue();

            outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
            expect(dropdown.open).toBeFalse();
        });

        it('closes on Escape and returns focus to the trigger', () => {
            const dropdown = mount('open');
            items(dropdown)[1].focus();

            const event = press(items(dropdown)[1], 'Escape');

            expect(dropdown.open).toBeFalse();
            expect(event.defaultPrevented).toBeTrue();
            expect(document.activeElement).toBe(triggerButton(dropdown));
        });

        it('leaves Escape in a submenu to the submenu', () => {
            const dropdown = mount('open', `<ltc-menu>
                <ltc-menu-item value="find">Find
                    <ltc-menu-item data-slot="submenu" value="next">Find next</ltc-menu-item>
                </ltc-menu-item>
            </ltc-menu>`);
            const find = items(dropdown)[0];
            find.focus();
            press(find, 'ArrowRight');

            press(document.activeElement, 'Escape');

            expect(find.submenuOpen).toBeFalse();
            expect(dropdown.open).toBeTrue();
            expect(document.activeElement).toBe(find);
        });

        it('closes when focus moves outside the dropdown', () => {
            const dropdown = mount('open');
            items(dropdown)[0].focus();

            dropdown.parentElement.querySelector('.outside').focus();

            expect(dropdown.open).toBeFalse();
        });

        it('stops listening for dismissal while disconnected', () => {
            const dropdown = mount('open');
            const parent = dropdown.parentElement;
            dropdown.remove();

            document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
            expect(dropdown.open).toBeTrue();

            parent.prepend(dropdown);
            document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
            expect(dropdown.open).toBeFalse();
        });
    });

    describe('keyboard', () => {
        it('opens and focuses the first or last item with ArrowDown and ArrowUp', () => {
            const dropdown = mount();
            const button = triggerButton(dropdown);

            press(button, 'ArrowDown');
            expect(dropdown.open).toBeTrue();
            expect(document.activeElement).toBe(items(dropdown)[0]);

            dropdown.hide();
            press(button, 'ArrowUp');
            expect(document.activeElement).toBe(items(dropdown)[2]);
        });

        it('focuses the first item when opened from the keyboard', () => {
            const dropdown = mount();

            triggerButton(dropdown).dispatchEvent(new MouseEvent('click', {
                bubbles: true, detail: 0,
            }));

            expect(document.activeElement).toBe(items(dropdown)[0]);
        });

        it('keeps focus on the trigger when opened with the pointer', () => {
            const dropdown = mount();
            triggerButton(dropdown).focus();

            triggerButton(dropdown).dispatchEvent(new MouseEvent('click', {
                bubbles: true, detail: 1,
            }));

            expect(dropdown.open).toBeTrue();
            expect(document.activeElement).toBe(triggerButton(dropdown));
        });
    });

    describe('selection', () => {
        it('closes and focuses the trigger when an item is selected', () => {
            const dropdown = mount('open');
            let selected;
            dropdown.addEventListener('ltc-select', event => { selected = event.detail.item; });

            items(dropdown)[1].click();

            expect(selected.value).toBe('copy');
            expect(dropdown.open).toBeFalse();
            expect(document.activeElement).toBe(triggerButton(dropdown));
        });

        it('stays open on select when asked', () => {
            const dropdown = mount('open stay-open-on-select');

            items(dropdown)[2].click();

            expect(dropdown.open).toBeTrue();
            expect(items(dropdown)[2].checked).toBeTrue();
        });
    });

    describe('submenus', () => {
        function nestedMenu() {
            return `<ltc-menu>
                <ltc-menu-item value="find">Find
                    <ltc-menu-item data-slot="submenu" value="next">Find next</ltc-menu-item>
                </ltc-menu-item>
            </ltc-menu>`;
        }

        it('closes when an item in a submenu is selected', () => {
            const dropdown = mount('open', nestedMenu());
            const [find] = items(dropdown);
            const selected = [];
            dropdown.addEventListener('ltc-select', event => selected.push(event.detail.item.value));

            find.showSubmenu();
            find.submenu.querySelector('ltc-menu-item').click();

            expect(selected).toEqual(['next']);
            expect(dropdown.open).toBeFalse();
            expect(find.submenuOpen).toBeFalse();
        });

        it('closes open submenus when hidden', () => {
            const dropdown = mount('open', nestedMenu());
            const [find] = items(dropdown);
            find.showSubmenu();

            dropdown.hide();

            expect(find.submenuOpen).toBeFalse();
            expect(find.getAttribute('aria-expanded')).toBe('false');
        });
    });

    describe('sizing', () => {
        it('grows the panel to the trigger width without shrinking wider content', async () => {
            const dropdown = mount('open', '<div style="width: 20px;">Narrow</div>');
            const trigger = dropdown.querySelector('[data-slot="trigger"]');
            await next(popupOf(dropdown), 'ltc-reposition');

            const width = surfaceOf(dropdown).getBoundingClientRect().width;
            expect(width).toBeCloseTo(trigger.getBoundingClientRect().width, 0);
        });
    });
});
