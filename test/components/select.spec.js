import '../../src/all.js';
import colorStyles from '../../src/theme/colors.css';
import themeRoleStyles from '../../src/theme/theme-roles.css';
import geometryStyles from '../../src/theme/geometry.css';

function press(target, key) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
}

describe('ltc-select', () => {
    const hosts = [];

    function mount(attributes = '', choices = frameOptions(), container = 'div') {
        const host = document.createElement(container);
        host.innerHTML = `<ltc-select label="Frame" ${attributes}>${choices}</ltc-select>`;
        document.body.append(host);
        hosts.push(host);
        return host.querySelector('ltc-select');
    }

    function frameOptions() {
        return `
            <ltc-option value="gold">Gold</ltc-option>
            <ltc-option value="silver">Silver</ltc-option>
            <ltc-option value="bronze" disabled>Bronze</ltc-option>
            <ltc-option value="iron">Iron</ltc-option>`;
    }

    function combobox(select) {
        return select.querySelector(':scope > .ltc-select-combobox');
    }

    function displayText(select) {
        return select.querySelector('.ltc-select-display').textContent;
    }

    function options(select) {
        return [...select.querySelectorAll('ltc-option')];
    }

    function currentOption(select) {
        const id = combobox(select).getAttribute('aria-activedescendant');
        return id ? document.getElementById(id) : null;
    }

    function recordEvents(select) {
        const events = [];
        for (const type of ['input', 'change', 'ltc-clear'])
            select.addEventListener(type, () => events.push(type));
        return events;
    }

    afterEach(() => {
        for (const host of hosts.splice(0)) host.remove();
    });

    describe('as a listbox', () => {
        it('builds a labelled combobox that controls a listbox of its options', () => {
            const select = mount();
            const trigger = combobox(select);
            const listbox = select.querySelector('[role="listbox"]');
            const label = select.querySelector(':scope > label');

            expect(trigger.getAttribute('role')).toBe('combobox');
            expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
            expect(trigger.getAttribute('aria-expanded')).toBe('false');
            expect(trigger.getAttribute('aria-controls')).toBe(listbox.id);
            expect(trigger.ariaLabelledByElements).toEqual([label]);
            expect(label.textContent).toBe('Frame');
            expect(options(select).every(option => listbox.contains(option))).toBeTrue();
        });

        it('is named and focused by a native label wrapped around it', () => {
            const label = document.createElement('label');
            label.innerHTML = `Rarity <ltc-select>${frameOptions()}</ltc-select>`;
            document.body.append(label);
            hosts.push(label);
            const select = label.querySelector('ltc-select');

            expect(select.querySelector(':scope > label')).toBeNull();
            expect(combobox(select).ariaLabelledByElements).toEqual([label]);
            label.click();
            expect(document.activeElement).toBe(combobox(select));
        });

        it('is named by an explicit label referencing its id', () => {
            const host = document.createElement('div');
            host.innerHTML = `<label for="frame-select">Rarity</label>
                <ltc-select id="frame-select">${frameOptions()}</ltc-select>`;
            document.body.append(host);
            hosts.push(host);
            const label = host.querySelector('label');
            const select = host.querySelector('ltc-select');

            expect(combobox(select).ariaLabelledByElements).toEqual([label]);
        });

        it('ignores a wrapping label whose control is another element', () => {
            const host = document.createElement('div');
            host.innerHTML = `<input id="other">
                <label for="other">Other <ltc-select>${frameOptions()}</ltc-select></label>`;
            document.body.append(host);
            hosts.push(host);
            const select = host.querySelector('ltc-select');

            expect(combobox(select).ariaLabelledByElements).toBeNull();
            expect(combobox(select).hasAttribute('aria-labelledby')).toBeFalse();
        });

        it('updates external labels when moved into or out of a native label', () => {
            const host = document.createElement('div');
            const label = document.createElement('label');
            label.textContent = 'Rarity ';
            host.innerHTML = `<ltc-select>${frameOptions()}</ltc-select>`;
            host.append(label);
            document.body.append(host);
            hosts.push(host);
            const select = host.querySelector('ltc-select');

            expect(combobox(select).ariaLabelledByElements).toBeNull();
            label.append(select);
            expect(combobox(select).ariaLabelledByElements).toEqual([label]);
            host.append(select);
            expect(combobox(select).ariaLabelledByElements).toBeNull();
        });

        it('shows the placeholder until a value is selected', () => {
            const select = mount('placeholder="Choose a frame"');

            expect(select.value).toBe('');
            expect(displayText(select)).toBe('Choose a frame');

            select.value = 'silver';

            expect(displayText(select)).toBe('Silver');
            expect(options(select)[1].selected).toBeTrue();
            expect(options(select)[1].getAttribute('aria-selected')).toBe('true');
        });

        it('reads its value from the attribute, or else from selected options', () => {
            const fromAttribute = mount('value="iron"');
            const fromOptions = mount('', `
                <ltc-option value="gold">Gold</ltc-option>
                <ltc-option value="silver" selected>Silver</ltc-option>`);

            expect(fromAttribute.value).toBe('iron');
            expect(displayText(fromAttribute)).toBe('Iron');
            expect(fromOptions.value).toBe('silver');
            expect(displayText(fromOptions)).toBe('Silver');
        });

        it('applies a value set before it connects', () => {
            const select = document.createElement('ltc-select');
            select.value = 'gold';
            select.innerHTML = frameOptions();
            const host = document.createElement('div');
            host.append(select);
            document.body.append(host);
            hosts.push(host);

            expect(displayText(select)).toBe('Gold');
            expect(options(select)[0].selected).toBeTrue();
        });

        it('opens from the keyboard and moves the active option past disabled ones', () => {
            const select = mount('value="silver"');
            const trigger = combobox(select);
            trigger.focus();

            press(trigger, 'ArrowDown');
            expect(select.open).toBeTrue();
            expect(currentOption(select)).toBe(options(select)[1]);
            expect(options(select)[1].current).toBeTrue();

            press(trigger, 'ArrowDown');
            expect(currentOption(select)).toBe(options(select)[3]);
            press(trigger, 'Home');
            expect(currentOption(select)).toBe(options(select)[0]);
            press(trigger, 'i');
            expect(currentOption(select)).toBe(options(select)[3]);
            expect(document.activeElement).toBe(trigger);
        });

        it('selects the active option with Enter, closes, and emits input and change', () => {
            const select = mount();
            const events = recordEvents(select);
            const trigger = combobox(select);
            trigger.focus();

            press(trigger, 'ArrowDown');
            press(trigger, 'ArrowDown');
            press(trigger, 'Enter');

            expect(select.value).toBe('silver');
            expect(select.open).toBeFalse();
            expect(events).toEqual(['input', 'change']);
            expect(trigger.hasAttribute('aria-activedescendant')).toBeFalse();
        });

        it('selects a clicked option without leaking ltc-select', () => {
            const select = mount('open');
            const leaked = [];
            select.parentElement.addEventListener('ltc-select', () => leaked.push(true));

            options(select)[3].click();

            expect(select.value).toBe('iron');
            expect(select.open).toBeFalse();
            expect(leaked).toEqual([]);
        });

        it('toggles values when multiple and summarizes hidden labels', () => {
            const select = mount('multiple max-options-visible="1" value="gold iron"');

            expect(select.value).toEqual(['gold', 'iron']);
            expect(displayText(select)).toBe('Gold +1');

            select.show();
            options(select)[1].click();
            options(select)[0].click();

            expect(select.value).toEqual(['iron', 'silver']);
            expect(select.open).toBeTrue();
            expect(select.querySelector('[role="listbox"]')
                .getAttribute('aria-multiselectable')).toBe('true');
        });

        it('shows selected labels as removable tags and summarizes hidden ones', () => {
            const select = mount(
                'multiple tags size="small" max-options-visible="2" value="gold silver iron"'
            );
            const tags = [...select.querySelectorAll('.ltc-select-display > ltc-tag')];

            expect(tags.map(tag => tag.textContent.trim())).toEqual(['Gold', 'Silver', '+1']);
            expect(tags.map(tag => tag.removable)).toEqual([true, true, false]);
            expect(tags.every(tag => tag.size === 'small')).toBeTrue();
        });

        it('removes a value from its tag without opening the list', () => {
            const select = mount('multiple tags value="gold iron"');
            const events = recordEvents(select);
            const [gold] = select.querySelectorAll('.ltc-select-display > ltc-tag');

            gold.querySelector('[data-slot="remove"]').click();

            expect(select.value).toEqual(['iron']);
            expect(select.open).toBeFalse();
            expect(events).toEqual(['input', 'change']);
            expect(document.activeElement).toBe(combobox(select));
            expect(displayText(select).trim()).toBe('Iron');
        });

        it('keeps tags fixed while disabled and shows text without tags', () => {
            const select = mount('multiple tags disabled value="gold iron"');
            const tags = () => [...select.querySelectorAll('.ltc-select-display > ltc-tag')];

            expect(tags().map(tag => tag.removable)).toEqual([false, false]);
            select.disabled = false;
            expect(tags().map(tag => tag.removable)).toEqual([true, true]);
            select.tags = false;
            expect(tags()).toEqual([]);
            expect(displayText(select)).toBe('Gold, Iron');
            select.tags = true;
            select.multiple = false;
            expect(displayText(select)).toBe('Gold');
        });

        it('clears its value from the clear button', () => {
            const select = mount('clearable value="gold"');
            const events = recordEvents(select);
            const clear = select.querySelector('.ltc-select-clear');

            expect(clear.hidden).toBeFalse();
            clear.click();

            expect(select.value).toBe('');
            expect(clear.hidden).toBeTrue();
            expect(select.open).toBeFalse();
            expect(events).toEqual(['ltc-clear', 'input', 'change']);
        });

        it('shows slotted expand and clear icons in place of the defaults', () => {
            const icons = `<ltc-icon data-slot="expand-icon" library="core" name="arrow-up">
                </ltc-icon><ltc-icon data-slot="clear-icon" library="core" name="close">
                </ltc-icon>`;
            const select = mount('clearable value="gold"', frameOptions() + icons);
            const expand = select.querySelector('[data-slot="expand-icon"]');
            const clear = select.querySelector('.ltc-select-clear');
            const clearIcon = select.querySelector('[data-slot="clear-icon"]');

            expect(expand.parentNode).toBe(combobox(select));
            expect(combobox(select).lastElementChild).toBe(expand);
            expect(getComputedStyle(combobox(select), '::after').display).toBe('none');
            expect(clearIcon.parentNode).toBe(clear);
            expect(getComputedStyle(clear).maskImage).toBe('none');
            expect(options(select).length).toBe(4);
            expect(select.querySelector('.ltc-select-listbox [data-slot$="-icon"]')).toBeNull();
            select.show();
            expect(getComputedStyle(expand).rotate).toBe('-180deg');
            select.hide();
            clearIcon.click();
            expect(select.value).toBe('');
        });

        it('does not open while disabled', () => {
            const select = mount('disabled');

            combobox(select).click();

            expect(select.open).toBeFalse();
            expect(combobox(select).tabIndex).toBe(-1);
        });
    });

    describe('variants', () => {
        function boxStyles(control) {
            const style = getComputedStyle(control);
            return {
                background: style.backgroundColor,
                border: style.borderTopStyle,
                radius: style.borderTopLeftRadius,
                height: style.height,
            };
        }

        function inputBox(attributes) {
            const host = document.createElement('div');
            host.innerHTML = `<ltc-input ${attributes}></ltc-input>`;
            document.body.append(host);
            hosts.push(host);
            return host.querySelector('.ltc-input-box');
        }

        it('draws filled and pill selects exactly like filled and pill inputs', () => {
            const style = document.createElement('style');
            style.textContent = `${colorStyles}\n${geometryStyles}`;
            document.head.append(style);
            for (const attributes of ['', 'variant="filled"', 'pill', 'variant="filled" pill']) {
                const select = mount(attributes);
                expect(boxStyles(combobox(select))).toEqual(boxStyles(inputBox(attributes)));
            }
            style.remove();
        });

        it('reflects variant and pill', () => {
            const select = mount();

            expect(select.variant).toBe('standard');
            expect(select.pill).toBeFalse();
            select.variant = 'filled';
            select.pill = true;
            expect(select.getAttribute('variant')).toBe('filled');
            expect(select.hasAttribute('pill')).toBeTrue();
        });
    });

    describe('in a form', () => {
        function mountForm(attributes, choices = frameOptions()) {
            const select = mount(`name="frame" ${attributes}`, choices, 'form');
            return { select, form: select.closest('form') };
        }

        it('submits with a form it names by id from outside it', () => {
            const form = document.createElement('form');
            form.id = 'ltc-select-outside-form';
            document.body.append(form);
            hosts.push(form);
            const select = mount(`name="frame" value="gold" form="${form.id}"`);

            expect(form.contains(select)).toBeFalse();
            expect(select.form).toBe(form);
            expect(new FormData(form).get('frame')).toBe('gold');
        });

        it('submits its value under its name', () => {
            const { form, select } = mountForm('value="gold"');

            expect(new FormData(form).get('frame')).toBe('gold');
            select.value = '';
            expect(new FormData(form).has('frame')).toBeFalse();
        });

        it('submits each value when multiple', () => {
            const { form } = mountForm('multiple value="gold iron"');

            expect(new FormData(form).getAll('frame')).toEqual(['gold', 'iron']);
        });

        it('is invalid while required and empty', () => {
            const { select } = mountForm('required');

            expect(select.checkValidity()).toBeFalse();
            expect(select.validity.valueMissing).toBeTrue();
            select.value = 'gold';
            expect(select.checkValidity()).toBeTrue();
        });

        it('restores its default value on form reset', () => {
            const { form, select } = mountForm('value="gold"');
            select.value = 'iron';

            form.reset();

            expect(select.value).toBe('gold');
            expect(displayText(select)).toBe('Gold');
        });
    });

    describe('with nested menu items', () => {
        function nestedChoices() {
            return `
                <ltc-menu-item>Frame
                    <ltc-menu-item data-slot="submenu" type="radio" value="gold">Gold</ltc-menu-item>
                    <ltc-menu-item data-slot="submenu" type="radio" value="silver">Silver</ltc-menu-item>
                </ltc-menu-item>
                <ltc-menu-item type="radio" value="none">None</ltc-menu-item>`;
        }

        it('opens a menu and shows the selected item with its path', () => {
            const select = mount('value="silver"', nestedChoices());
            const trigger = combobox(select);

            expect(trigger.getAttribute('role')).toBe('button');
            expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
            expect(select.querySelector('ltc-menu')).not.toBeNull();
            expect(displayText(select)).toBe('Frame / Silver');
            expect(select.querySelector('[value="silver"]').checked).toBeTrue();
        });

        it('highlights the submenu item that holds the chosen item', () => {
            const style = document.createElement('style');
            style.textContent = `${colorStyles}\n${themeRoleStyles}`;
            document.head.append(style);
            const select = mount('value="silver"', nestedChoices());
            select.parentElement.className = 'ltc-theme-light';
            const [frame, none] = select.querySelectorAll('ltc-menu > ltc-menu-item');
            const background = item => getComputedStyle(item).backgroundColor;
            const highlighted = background(frame);

            expect(highlighted).not.toBe(background(none));
            select.value = 'none';
            expect(background(none)).toBe(highlighted);
            expect(background(frame)).not.toBe(highlighted);
            style.remove();
        });

        it('selects an item from a submenu and closes', () => {
            const select = mount('', nestedChoices());
            const events = recordEvents(select);
            const frame = select.querySelector('ltc-menu > ltc-menu-item');
            select.show();
            frame.showSubmenu();

            select.querySelector('[value="gold"]').click();

            expect(select.value).toBe('gold');
            expect(select.open).toBeFalse();
            expect(frame.submenuOpen).toBeFalse();
            expect(events).toEqual(['input', 'change']);
            expect(displayText(select)).toBe('Frame / Gold');
        });

        it('focuses the first item when opened from the keyboard', () => {
            const select = mount('', nestedChoices());
            const trigger = combobox(select);
            trigger.focus();

            press(trigger, 'ArrowDown');

            expect(select.open).toBeTrue();
            expect(document.activeElement).toBe(select.querySelector('ltc-menu > ltc-menu-item'));
        });
    });

    describe('with menu item prefixes', () => {
        function themeChoices() {
            return `
                <ltc-menu-item type="radio" value="dark">
                    <i id="dark-swatch" data-slot="prefix">D</i>Dark
                </ltc-menu-item>
                <ltc-menu-item type="radio" value="light">
                    <i data-slot="prefix">L</i>Light
                </ltc-menu-item>
                <ltc-menu-item type="radio" value="system">System</ltc-menu-item>`;
        }

        function shownPrefixes(select) {
            const prefixes = combobox(select).querySelectorAll('[data-slot="prefix"]');
            return [...prefixes].map(prefix => prefix.textContent);
        }

        it('shows a hidden-from-ARIA copy of the selected item prefix', () => {
            const select = mount('value="dark"', themeChoices());
            const copy = combobox(select).querySelector('[data-slot="prefix"]');

            expect(shownPrefixes(select)).toEqual(['D']);
            expect(copy.getAttribute('aria-hidden')).toBe('true');
            expect(copy.id).toBe('');
            expect(select.querySelector('[value="dark"] > #dark-swatch')).not.toBeNull();
        });

        it('follows the selection and drops the prefix when there is none to show', () => {
            const select = mount('value="dark" clearable placeholder="Theme"', themeChoices());

            select.querySelector('[value="light"]').click();
            expect(shownPrefixes(select)).toEqual(['L']);
            select.value = 'system';
            expect(shownPrefixes(select)).toEqual([]);
            select.value = 'dark';
            expect(shownPrefixes(select)).toEqual(['D']);
            select.value = '';
            expect(shownPrefixes(select)).toEqual([]);
            expect(displayText(select)).toBe('Theme');
        });

        it('keeps its own prefix instead of the item prefix', () => {
            const own = '<b data-slot="prefix">Own</b>';
            const select = mount('value="dark"', own + themeChoices());

            expect(shownPrefixes(select)).toEqual(['Own']);
            select.value = 'light';
            expect(shownPrefixes(select)).toEqual(['Own']);
            expect(displayText(select)).toBe('Light');
        });

        it('shows the prefix of an item in an unopened submenu', () => {
            const select = mount('value="gold"', `<ltc-menu-item>Frame
                <ltc-menu-item data-slot="submenu" type="radio" value="gold">
                    <i data-slot="prefix">G</i>Gold
                </ltc-menu-item>
            </ltc-menu-item>`);

            expect(shownPrefixes(select)).toEqual(['G']);
            expect(displayText(select)).toBe('GFrame / Gold');
        });

        it('shows only labels when multiple', () => {
            const select = mount('multiple value="dark light"', themeChoices());

            expect(shownPrefixes(select)).toEqual([]);
            expect(displayText(select)).toBe('Dark, Light');
        });
    });

    describe('with option prefixes', () => {
        function elementChoices() {
            return `
                <ltc-option value="fire">
                    <i id="fire-icon" data-slot="prefix">F</i>Fire
                </ltc-option>
                <ltc-option value="water">
                    <i data-slot="prefix">W</i>Water
                </ltc-option>
                <ltc-option value="earth">
                    <i data-slot="prefix">E</i>Earth
                </ltc-option>
                <ltc-option value="plain">Plain</ltc-option>`;
        }

        function shownPrefixes(select) {
            const prefixes = combobox(select).querySelectorAll('[data-slot="prefix"]');
            return [...prefixes].map(prefix => prefix.textContent);
        }

        it('shows a hidden-from-ARIA copy of the selected option prefix in listbox mode', () => {
            const select = mount('value="fire"', elementChoices());
            const copy = combobox(select).querySelector('[data-slot="prefix"]');

            expect(shownPrefixes(select)).toEqual(['F']);
            expect(copy.getAttribute('aria-hidden')).toBe('true');
            expect(copy.id).toBe('');
            expect(select.querySelector('[value="fire"] > #fire-icon')).not.toBeNull();
            expect(displayText(select)).toBe('FFire');
        });

        it('updates and clears the option prefix as selection changes', () => {
            const select = mount('value="fire" clearable placeholder="Element"', elementChoices());

            options(select)[1].click();
            expect(shownPrefixes(select)).toEqual(['W']);
            select.value = 'plain';
            expect(shownPrefixes(select)).toEqual([]);
            expect(displayText(select)).toBe('Plain');
            select.value = '';
            expect(shownPrefixes(select)).toEqual([]);
            expect(displayText(select)).toBe('Element');
        });

        it('keeps its own prefix instead of the selected option prefix', () => {
            const own = '<b data-slot="prefix">Own</b>';
            const select = mount('value="fire"', own + elementChoices());

            expect(shownPrefixes(select)).toEqual(['Own']);
            select.value = 'water';
            expect(shownPrefixes(select)).toEqual(['Own']);
            expect(displayText(select)).toBe('Water');
        });

        it('shows only labels by default when multiple', () => {
            const select = mount('multiple value="fire water"', elementChoices());

            expect(shownPrefixes(select)).toEqual([]);
            expect(displayText(select)).toBe('Fire, Water');
        });
    });

    describe('with display="prefix"', () => {
        function elementChoices() {
            return `
                <ltc-option value="fire">
                    <i id="fire-badge" data-slot="prefix">F</i>Fire
                </ltc-option>
                <ltc-option value="water">
                    <i data-slot="prefix">W</i>Water
                </ltc-option>
                <ltc-option value="earth">
                    <i data-slot="prefix">E</i>Earth
                </ltc-option>
                <ltc-option value="plain">Plain</ltc-option>`;
        }

        function prefixItems(select) {
            return [...select.querySelectorAll('.ltc-select-display > .ltc-select-prefix-item')];
        }

        function srSummary(select) {
            return select.querySelector('.ltc-select-display > .ltc-select-sr-only');
        }

        it('shows cloned prefixes in a compact row with tooltips and screen-reader labels', () => {
            const select = mount('multiple display="prefix" value="fire water"', elementChoices());
            const items = prefixItems(select);
            const firstCopy = items[0].querySelector('[data-slot="prefix"]');

            expect(select.display).toBe('prefix');
            expect(items.length).toBe(2);
            expect(items.map(item => item.title)).toEqual(['Fire', 'Water']);
            expect(items.map(item => item.textContent)).toEqual(['F', 'W']);
            expect(items.every(item => item.getAttribute('aria-hidden') === 'true')).toBeTrue();
            expect(firstCopy.id).toBe('');
            expect(firstCopy.getAttribute('aria-hidden')).toBe('true');
            expect(srSummary(select).textContent).toBe('Fire, Water');
        });

        it('falls back to the label when a selected option has no prefix', () => {
            const select = mount('multiple display="prefix" value="fire plain"', elementChoices());
            const items = prefixItems(select);

            expect(items.length).toBe(2);
            expect(items[0].title).toBe('Fire');
            expect(items[0].textContent).toBe('F');
            expect(items[1].title).toBe('');
            expect(items[1].textContent).toBe('Plain');
            expect(srSummary(select).textContent).toBe('Fire, Plain');
        });

        it('preserves placeholder when empty and clears back to placeholder', () => {
            const select = mount(
                'multiple display="prefix" clearable placeholder="Pick elements"',
                elementChoices()
            );
            const display = select.querySelector('.ltc-select-display');

            expect(display.hasAttribute('data-placeholder')).toBeTrue();
            expect(display.textContent).toBe('Pick elements');
            expect(prefixItems(select)).toEqual([]);

            select.value = ['fire', 'water'];
            expect(display.hasAttribute('data-placeholder')).toBeFalse();
            expect(prefixItems(select).length).toBe(2);

            select.querySelector('.ltc-select-clear').click();
            expect(select.value).toEqual([]);
            expect(display.hasAttribute('data-placeholder')).toBeTrue();
            expect(display.textContent).toBe('Pick elements');
        });

        it('respects maxOptionsVisible with an overflow indicator and 0 for unlimited', () => {
            const select = mount(
                'multiple display="prefix" max-options-visible="2" value="fire water earth"',
                elementChoices()
            );
            const overflow = () => select.querySelector('.ltc-select-display > .ltc-select-overflow');

            expect(prefixItems(select).length).toBe(2);
            expect(overflow().textContent).toBe('+1');
            expect(overflow().getAttribute('aria-hidden')).toBe('true');
            expect(srSummary(select).textContent).toBe('Fire, Water, Earth');

            select.maxOptionsVisible = 0;
            expect(prefixItems(select).length).toBe(3);
            expect(overflow()).toBeNull();
        });

        it('works in single select and menu mode and updates when display changes', () => {
            const single = mount('display="prefix" value="fire"', elementChoices());
            expect(prefixItems(single).map(item => item.title)).toEqual(['Fire']);
            expect(srSummary(single).textContent).toBe('Fire');

            single.display = 'default';
            expect(prefixItems(single)).toEqual([]);
            expect(displayText(single)).toBe('FFire');

            const menu = mount('multiple display="prefix" value="dark light"', `
                <ltc-menu-item type="checkbox" value="dark">
                    <i data-slot="prefix">D</i>Dark
                </ltc-menu-item>
                <ltc-menu-item type="checkbox" value="light">
                    <i data-slot="prefix">L</i>Light
                </ltc-menu-item>`);
            expect(prefixItems(menu).map(item => item.title)).toEqual(['Dark', 'Light']);
            expect(srSummary(menu).textContent).toBe('Dark, Light');
        });

        it('applies display set before connecting', () => {
            const select = document.createElement('ltc-select');
            select.multiple = true;
            select.display = 'prefix';
            select.value = ['fire', 'water'];
            select.innerHTML = elementChoices();
            const host = document.createElement('div');
            host.append(select);
            document.body.append(host);
            hosts.push(host);

            expect(prefixItems(select).length).toBe(2);
            expect(srSummary(select).textContent).toBe('Fire, Water');
        });
    });

    describe('with renderDisplay', () => {
        it('renders custom nodes, strings, and iterables and passes choices and host', () => {
            const select = mount('multiple value="gold iron"');
            const calls = [];

            select.renderDisplay = (choices, host) => {
                calls.push({ choices, host });
                return `${choices.length} selected`;
            };

            expect(calls.length).toBe(1);
            expect(calls[0].host).toBe(select);
            expect(calls[0].choices.map(choice => choice.value)).toEqual(['gold', 'iron']);
            expect(displayText(select)).toBe('2 selected');

            select.renderDisplay = choices => {
                const badge = document.createElement('strong');
                badge.textContent = choices.map(choice => choice.value).join('+');
                return badge;
            };
            expect(select.querySelector('.ltc-select-display > strong').textContent)
                .toBe('gold+iron');

            select.renderDisplay = choices => choices.map(choice => {
                const span = document.createElement('span');
                span.className = 'custom-chip';
                span.textContent = choice.getTextLabel();
                return span;
            });
            const chips = [...select.querySelectorAll('.ltc-select-display > .custom-chip')];
            expect(chips.map(chip => chip.textContent)).toEqual(['Gold', 'Iron']);

            select.renderDisplay = () => null;
            expect(displayText(select)).toBe('');
        });

        it('restores the built-in display when renderDisplay is cleared', () => {
            const select = mount('multiple value="gold iron"');
            select.renderDisplay = () => 'Custom';
            expect(displayText(select)).toBe('Custom');

            select.renderDisplay = null;
            expect(displayText(select)).toBe('Gold, Iron');
        });

        it('shows placeholder without calling renderDisplay when nothing is selected', () => {
            const select = mount('placeholder="Choose one"');
            let called = 0;

            select.renderDisplay = () => {
                called += 1;
                return 'Custom';
            };

            expect(called).toBe(0);
            expect(displayText(select)).toBe('Choose one');

            select.value = 'gold';
            expect(called).toBe(1);
            expect(displayText(select)).toBe('Custom');

            select.value = '';
            expect(called).toBe(1);
            expect(displayText(select)).toBe('Choose one');
        });

        it('takes precedence over display="prefix" and tags and replays pre-upgrade', () => {
            const select = document.createElement('ltc-select');
            select.multiple = true;
            select.tags = true;
            select.display = 'prefix';
            select.value = ['gold', 'iron'];
            select.renderDisplay = choices => `Custom:${choices.length}`;
            select.innerHTML = frameOptions();
            const host = document.createElement('div');
            host.append(select);
            document.body.append(host);
            hosts.push(host);

            expect(displayText(select)).toBe('Custom:2');
        });
    });

    it('keeps its list hidden and creates no popup until it first opens', () => {
        const select = mount('value="gold"');
        const listbox = select.querySelector('[role="listbox"]');

        expect(select.querySelector('ltc-popup')).toBeNull();
        expect(listbox.checkVisibility()).toBeFalse();
        expect(displayText(select)).toBe('Gold');

        select.show();

        expect(select.querySelector('ltc-popup').contains(listbox)).toBeTrue();
        expect(listbox.checkVisibility()).toBeTrue();
        expect(currentOption(select).value).toBe('gold');
    });

    it('opens with its popup when open is present at upgrade', () => {
        const select = mount('open value="gold" help-text="Pick one"');
        const popup = select.querySelector(':scope > ltc-popup');
        const order = [...select.children].map(child => child.className.split(' ')[0]);

        expect(popup.contains(select.querySelector('[role="listbox"]'))).toBeTrue();
        expect(popup.querySelector(':scope > [popover]').matches(':popover-open')).toBeTrue();
        expect(order.indexOf('ltc-select-combobox')).toBeLessThan(order.indexOf('ltc-popup'));
        expect(select.firstElementChild.localName).toBe('label');
    });

    it('keeps one trigger and list across reconnects', () => {
        const select = mount('value="gold"');
        const parent = select.parentElement;

        select.remove();
        parent.append(select);

        expect(select.querySelectorAll('.ltc-select-combobox').length).toBe(1);
        expect(select.querySelectorAll('[role="listbox"]').length).toBe(1);
        expect(displayText(select)).toBe('Gold');
    });

    describe('provision', () => {
        function provisionData(items) {
            return {
                items,
                render(element, item) {
                    element.value = item.id;
                    element.textContent = item.name;
                },
                isDivider: item => item.separator,
            };
        }

        it('replaces its options with ones rendered from data and keeps its value', () => {
            const select = mount('value="stone"');

            select.provision(provisionData([
                { id: 'parchment', name: 'Parchment' },
                { separator: true },
                { id: 'stone', name: 'Stone' },
            ]));

            expect(options(select).map(option => option.value)).toEqual(['parchment', 'stone']);
            expect(select.querySelector('[role="listbox"] > ltc-divider')).not.toBeNull();
            expect(displayText(select)).toBe('Stone');
            expect(options(select)[1].selected).toBeTrue();
        });

        it('becomes a nested menu for nested data and shows a value from an unopened submenu', () => {
            const select = mount('value="silver"');

            select.provision(provisionData([
                { id: 'frame', name: 'Frame', items: [
                    { id: 'gold', name: 'Gold' },
                    { id: 'silver', name: 'Silver' },
                ] },
                { id: 'border', name: 'Border', items: [{ id: 'thin', name: 'Thin' }] },
            ]));
            const [frame, border] = select.querySelectorAll('ltc-menu > ltc-menu-item');

            expect(combobox(select).getAttribute('aria-haspopup')).toBe('menu');
            expect(combobox(select).hasAttribute('aria-controls')).toBeFalse();
            expect(displayText(select)).toBe('Frame / Silver');
            expect(select.querySelector('[value="silver"]').checked).toBeTrue();
            expect(frame.submenu).not.toBeNull();
            expect(border.querySelector('ltc-menu-item')).toBeNull();
        });

        it('applies data provided before it connects', () => {
            const select = document.createElement('ltc-select');
            select.value = 'stone';
            select.provision(provisionData([
                { id: 'parchment', name: 'Parchment' },
                { id: 'stone', name: 'Stone' },
            ]));
            const host = document.createElement('div');
            host.append(select);
            document.body.append(host);
            hosts.push(host);

            expect(options(select).length).toBe(2);
            expect(displayText(select)).toBe('Stone');
        });
    });

    it('highlights a single choice and marks multiple choices with a check', () => {
        const single = mount('value="gold"');
        const multiple = mount('multiple value="gold"');
        const [singleChoice, multipleChoice] = [single, multiple]
            .map(select => select.querySelector('ltc-option[value="gold"]'));
        const markerDisplay = option => getComputedStyle(option, '::before').display;
        const paddingStart = option => parseFloat(getComputedStyle(option).paddingLeft);
        const theme = document.createElement('style');
        theme.textContent = geometryStyles;
        single.before(theme);
        for (const select of [single, multiple]) {
            select.style.setProperty('--ltc-color-primary-100', 'rgb(1, 2, 3)');
            select.show();
            press(combobox(select), 'ArrowDown');
        }

        expect(markerDisplay(singleChoice)).toBe('none');
        expect(getComputedStyle(singleChoice).backgroundColor).toBe('rgb(1, 2, 3)');
        expect(markerDisplay(multipleChoice)).not.toBe('none');
        expect(getComputedStyle(multipleChoice).backgroundColor).not.toBe('rgb(1, 2, 3)');
        expect(paddingStart(singleChoice)).toBeLessThan(paddingStart(multipleChoice));
    });

    it('centers the placeholder of an empty tags select', () => {
        const select = mount('multiple tags size="small" placeholder="No selection"');
        const theme = document.createElement('style');
        theme.textContent = geometryStyles;
        select.before(theme);
        const center = element => {
            const { top, bottom } = element.getBoundingClientRect();
            return (top + bottom) / 2;
        };
        const display = select.querySelector('.ltc-select-display');

        expect(Math.abs(center(display) - center(combobox(select)))).toBeLessThan(0.5);
    });

    it('applies focus ring styling when focused by pointer or opened', () => {
        const select = mount();
        const trigger = combobox(select);
        select.style.setProperty('--ltc-focus-shadow', '0 0 0 3px rgb(1, 2, 3)');

        expect(getComputedStyle(trigger).boxShadow).toBe('none');
        trigger.focus();
        expect(getComputedStyle(trigger).boxShadow).toContain('rgb(1, 2, 3)');
        trigger.blur();
        select.show();
        expect(getComputedStyle(trigger).boxShadow).toContain('rgb(1, 2, 3)');
    });
});
