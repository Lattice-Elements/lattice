import '../../src/all.js';

function press(target, key) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
}

function hover(target) {
    target.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
}

describe('ltc-menu-bar', () => {
    const hosts = [];

    function mount(markup = barMarkup()) {
        const host = document.createElement('div');
        host.innerHTML = markup;
        document.body.append(host);
        hosts.push(host);
        return host.querySelector('ltc-menu-bar');
    }

    function barMarkup(attributes = 'label="Main"') {
        return `<ltc-menu-bar ${attributes}>
            <ltc-dropdown>
                <ltc-button data-slot="trigger">File</ltc-button>
                <ltc-menu>
                    <ltc-menu-item value="new">New</ltc-menu-item>
                    <ltc-menu-item value="export">Export
                        <ltc-menu-item data-slot="submenu" value="png">PNG</ltc-menu-item>
                        <ltc-menu-item data-slot="submenu" value="pdf">PDF</ltc-menu-item>
                    </ltc-menu-item>
                </ltc-menu>
            </ltc-dropdown>
            <ltc-dropdown>
                <ltc-button data-slot="trigger">Edit</ltc-button>
                <ltc-menu>
                    <ltc-menu-item value="undo">Undo</ltc-menu-item>
                    <ltc-menu-item value="redo">Redo</ltc-menu-item>
                </ltc-menu>
            </ltc-dropdown>
            <ltc-button>Help</ltc-button>
        </ltc-menu-bar>`;
    }

    function parts(bar) {
        const [file, edit] = bar.querySelectorAll(':scope > ltc-dropdown');
        const help = bar.querySelector(':scope > ltc-button');
        return { file, edit, help };
    }

    function nativeOf(button) {
        return button.querySelector(':scope > button');
    }

    function triggerOf(dropdown) {
        return dropdown.querySelector(':scope > [data-slot="trigger"]');
    }

    function menuItems(dropdown) {
        return [...dropdown.querySelectorAll('[role="menu"] > ltc-menu-item')]
            .filter(item => !item.matches('[data-slot="submenu"]'));
    }

    afterEach(() => {
        for (const host of hosts.splice(0)) host.remove();
    });

    describe('structure', () => {
        it('exposes the menubar and menuitem roles on the native buttons', () => {
            const bar = mount();
            const { file, edit, help } = parts(bar);

            expect(bar.getAttribute('role')).toBe('menubar');
            expect(bar.getAttribute('aria-label')).toBe('Main');
            for (const item of [triggerOf(file), triggerOf(edit), help]) {
                expect(nativeOf(item).getAttribute('role')).toBe('menuitem');
                expect(item.hasAttribute('role')).toBeFalse();
            }
            expect(nativeOf(triggerOf(file)).getAttribute('aria-haspopup')).toBe('true');
        });

        it('keeps a single tab stop on the first item', () => {
            const bar = mount();
            const { file, edit, help } = parts(bar);

            expect(nativeOf(triggerOf(file)).tabIndex).toBe(0);
            expect(nativeOf(triggerOf(edit)).tabIndex).toBe(-1);
            expect(nativeOf(help).tabIndex).toBe(-1);
            expect(help.hasAttribute('tabindex')).toBeFalse();
        });

        it('keeps the role on an authored native button', () => {
            const bar = mount(`<ltc-menu-bar>
                <ltc-button><button class="authored">Help</button></ltc-button>
                <ltc-button><a class="link" href="#help">Docs</a></ltc-button>
            </ltc-menu-bar>`);

            expect(bar.querySelector('.authored').getAttribute('role')).toBe('menuitem');
            expect(bar.querySelector('.link').getAttribute('role')).toBe('menuitem');
        });

        it('skips children that are not menus or buttons', () => {
            const bar = mount(`<ltc-menu-bar>
                <span class="spacer"></span>
                <ltc-button>Help</ltc-button>
            </ltc-menu-bar>`);

            expect(bar.querySelector('.spacer').hasAttribute('role')).toBeFalse();
            expect(nativeOf(bar.querySelector('ltc-button')).tabIndex).toBe(0);
        });

        it('builds once across reconnects', () => {
            const bar = mount();
            const parent = bar.parentElement;
            bar.remove();
            parent.append(bar);

            expect(bar.querySelectorAll(':scope > ltc-dropdown')).toHaveSize(2);
            expect(bar.getAttribute('role')).toBe('menubar');
        });

        it('updates aria-label when the label changes', () => {
            const bar = mount();

            bar.label = 'Application';

            expect(bar.getAttribute('aria-label')).toBe('Application');
        });
    });

    describe('pointer', () => {
        it('switches menus on hover while one is open', () => {
            const bar = mount();
            const { file, edit } = parts(bar);

            hover(nativeOf(triggerOf(edit)));
            expect(edit.open).toBeFalse();

            file.show();
            hover(nativeOf(triggerOf(edit)));

            expect(file.open).toBeFalse();
            expect(edit.open).toBeTrue();
            expect(document.activeElement).toBe(nativeOf(triggerOf(edit)));
        });

        it('keeps one menu open at a time', () => {
            const bar = mount();
            const { file, edit } = parts(bar);

            file.show();
            edit.show();

            expect(file.open).toBeFalse();
            expect(edit.open).toBeTrue();
        });

        it('leaves the open menu open when a plain button is hovered', () => {
            const bar = mount();
            const { file, help } = parts(bar);

            file.show();
            hover(nativeOf(help));

            expect(file.open).toBeTrue();
        });
    });

    describe('keyboard', () => {
        it('moves between items with ArrowLeft, ArrowRight, Home, and End', () => {
            const bar = mount();
            const { file, edit, help } = parts(bar);
            nativeOf(triggerOf(file)).focus();

            press(nativeOf(triggerOf(file)), 'ArrowRight');
            expect(document.activeElement).toBe(nativeOf(triggerOf(edit)));
            expect(nativeOf(triggerOf(edit)).tabIndex).toBe(0);
            expect(nativeOf(triggerOf(file)).tabIndex).toBe(-1);

            press(document.activeElement, 'End');
            expect(document.activeElement).toBe(nativeOf(help));

            press(document.activeElement, 'ArrowRight');
            expect(document.activeElement).toBe(nativeOf(triggerOf(file)));

            press(document.activeElement, 'ArrowLeft');
            expect(document.activeElement).toBe(nativeOf(help));

            press(document.activeElement, 'Home');
            expect(document.activeElement).toBe(nativeOf(triggerOf(file)));
            expect(file.open).toBeFalse();
        });

        it('opens the neighboring menu when moving while a menu is open', () => {
            const bar = mount();
            const { file, edit } = parts(bar);
            press(nativeOf(triggerOf(file)), 'ArrowDown');

            press(nativeOf(triggerOf(file)), 'ArrowRight');

            expect(file.open).toBeFalse();
            expect(edit.open).toBeTrue();
            expect(document.activeElement).toBe(menuItems(edit)[0]);
        });

        it('moves to the next menu with ArrowRight on an item without a submenu', () => {
            const bar = mount();
            const { file, edit } = parts(bar);
            press(nativeOf(triggerOf(file)), 'ArrowDown');

            press(menuItems(file)[0], 'ArrowRight');

            expect(file.open).toBeFalse();
            expect(edit.open).toBeTrue();
            expect(document.activeElement).toBe(menuItems(edit)[0]);
        });

        it('opens a submenu with ArrowRight and closes it with ArrowLeft', () => {
            const bar = mount();
            const { file } = parts(bar);
            press(nativeOf(triggerOf(file)), 'ArrowDown');
            const exportItem = menuItems(file)[1];
            exportItem.focus();

            press(exportItem, 'ArrowRight');
            expect(exportItem.submenuOpen).toBeTrue();
            const png = exportItem.submenu.querySelector('ltc-menu-item');
            expect(document.activeElement).toBe(png);

            press(png, 'ArrowLeft');
            expect(exportItem.submenuOpen).toBeFalse();
            expect(document.activeElement).toBe(exportItem);
            expect(file.open).toBeTrue();
        });

        it('moves from a submenu to the next menu with ArrowRight', () => {
            const bar = mount();
            const { file, edit } = parts(bar);
            press(nativeOf(triggerOf(file)), 'ArrowDown');
            const exportItem = menuItems(file)[1];
            exportItem.focus();
            press(exportItem, 'ArrowRight');

            press(exportItem.submenu.querySelector('ltc-menu-item'), 'ArrowRight');

            expect(file.open).toBeFalse();
            expect(edit.open).toBeTrue();
            expect(document.activeElement).toBe(menuItems(edit)[0]);
        });

        it('moves to the previous menu with ArrowLeft in a top-level menu', () => {
            const bar = mount();
            const { file, help } = parts(bar);
            press(nativeOf(triggerOf(file)), 'ArrowDown');

            press(menuItems(file)[0], 'ArrowLeft');

            expect(file.open).toBeFalse();
            expect(document.activeElement).toBe(nativeOf(help));
        });

        it('closes a submenu with Escape and keeps its menu open', () => {
            const bar = mount();
            const { file } = parts(bar);
            press(nativeOf(triggerOf(file)), 'ArrowDown');
            const exportItem = menuItems(file)[1];
            exportItem.focus();
            press(exportItem, 'ArrowRight');

            press(document.activeElement, 'Escape');

            expect(exportItem.submenuOpen).toBeFalse();
            expect(file.open).toBeTrue();
            expect(document.activeElement).toBe(exportItem);

            press(exportItem, 'Escape');
            expect(file.open).toBeFalse();
            expect(document.activeElement).toBe(nativeOf(triggerOf(file)));
        });

        it('skips disabled buttons', () => {
            const bar = mount(`<ltc-menu-bar>
                <ltc-button>One</ltc-button>
                <ltc-button disabled>Two</ltc-button>
                <ltc-button>Three</ltc-button>
            </ltc-menu-bar>`);
            const [one, , three] = bar.querySelectorAll('ltc-button');
            nativeOf(one).focus();

            press(nativeOf(one), 'ArrowRight');

            expect(document.activeElement).toBe(nativeOf(three));
        });
    });

    describe('provision', () => {
        function provisionData(state = { saved: false }) {
            return {
                items: [
                    { label: 'File', items: () => [
                        { label: 'Save', disabled: state.saved },
                        { isDivider: true },
                        { label: 'Export', items: [{ label: 'PNG' }] },
                    ] },
                    { label: 'Edit', items: [{ label: 'Undo' }] },
                    { label: 'Help' },
                ],
                render(element, item) {
                    element.textContent = item.label;
                    element.disabled = Boolean(item.disabled);
                },
                isDivider: item => Boolean(item.isDivider),
            };
        }

        it('builds menus and buttons from data', () => {
            const bar = mount('<ltc-menu-bar></ltc-menu-bar>');

            bar.provision(provisionData());

            const { file, edit, help } = parts(bar);
            expect(triggerOf(file).textContent.trim()).toBe('File');
            expect(nativeOf(triggerOf(file)).getAttribute('role')).toBe('menuitem');
            expect(nativeOf(triggerOf(file)).tabIndex).toBe(0);
            expect(nativeOf(help).tabIndex).toBe(-1);
            expect(help.textContent.trim()).toBe('Help');
            expect(menuItems(edit).map(item => item.textContent.trim())).toEqual(['Undo']);
        });

        it('rebuilds a menu from a function each time it opens', () => {
            const state = { saved: false };
            const bar = mount('<ltc-menu-bar></ltc-menu-bar>');
            bar.provision(provisionData(state));
            const { file } = parts(bar);

            file.show();
            expect(menuItems(file)[0].disabled).toBeFalse();
            expect(file.querySelector('[role="menu"] > ltc-divider')).not.toBeNull();
            expect(menuItems(file)[1].hasSubmenu).toBeTrue();
            file.hide();

            state.saved = true;
            file.show();

            expect(menuItems(file)[0].disabled).toBeTrue();
        });

        it('builds data given before it connects', () => {
            const bar = document.createElement('ltc-menu-bar');
            bar.provision(provisionData());
            const host = document.createElement('div');
            host.append(bar);
            document.body.append(host);
            hosts.push(host);

            const { file, edit } = parts(bar);
            expect(nativeOf(triggerOf(file)).getAttribute('role')).toBe('menuitem');
            expect(nativeOf(triggerOf(edit)).tabIndex).toBe(-1);
        });

        it('opens provisioned menus from the keyboard', () => {
            const bar = mount('<ltc-menu-bar></ltc-menu-bar>');
            bar.provision(provisionData());
            const { file, edit } = parts(bar);

            press(nativeOf(triggerOf(file)), 'ArrowDown');
            expect(document.activeElement).toBe(menuItems(file)[0]);

            press(menuItems(file)[0], 'ArrowRight');
            expect(edit.open).toBeTrue();
            expect(document.activeElement).toBe(menuItems(edit)[0]);
        });
    });
});
