import '../../src/all.js';
import geometryStyles from '../../src/theme/geometry.css';
import typographyStyles from '../../src/theme/typography.css';

describe('ltc-button', () => {
    const hosts = [];

    function mount(markup) {
        const host = document.createElement('div');
        host.innerHTML = markup;
        document.body.append(host);
        hosts.push(host);
        return host.querySelector('ltc-button');
    }

    function controlOf(button) {
        return button.querySelector(':scope > button');
    }

    afterEach(() => {
        for (const host of hosts.splice(0)) host.remove();
    });

    it('names its native button with aria-label', () => {
        const button = mount('<ltc-button variant="icon" aria-label="Remove">x</ltc-button>');
        const control = button.querySelector('button');
        expect(control.getAttribute('aria-label')).toBe('Remove');

        button.setAttribute('aria-label', 'Delete');
        expect(control.getAttribute('aria-label')).toBe('Delete');
    });

    it('forwards popup ARIA attributes to the native button', () => {
        const button = mount('<ltc-button aria-haspopup="menu">Edit</ltc-button>');

        button.ariaExpanded = 'true';

        expect(controlOf(button).getAttribute('aria-haspopup')).toBe('menu');
        expect(controlOf(button).getAttribute('aria-expanded')).toBe('true');
        expect(button.ariaHasPopup).toBe('menu');
    });

    it('forwards popup ARIA properties assigned before it builds', () => {
        const button = document.createElement('ltc-button');
        button.ariaHasPopup = 'true';
        button.ariaExpanded = 'false';
        button.textContent = 'Edit';

        const host = document.createElement('div');
        host.append(button);
        document.body.append(host);
        hosts.push(host);

        expect(controlOf(button).getAttribute('aria-haspopup')).toBe('true');
        expect(controlOf(button).getAttribute('aria-expanded')).toBe('false');
    });
    it('leaves validity to its native control', () => {
        const button = mount('<ltc-button type="submit">Save</ltc-button>');

        expect('validity' in button).toBeFalse();
        expect('checkValidity' in button).toBeFalse();
        expect(controlOf(button).validity.valid).toBeTrue();
    });

    it('submits its name and value with the form', () => {
        const form = document.createElement('form');
        form.innerHTML = '<ltc-button type="submit" name="action" value="save">Save</ltc-button>';
        document.body.append(form);
        hosts.push(form);
        const button = form.querySelector('ltc-button');
        let submitted;
        form.addEventListener('submit', event => {
            event.preventDefault();
            submitted = new FormData(form, event.submitter);
        });

        expect(controlOf(button).name).toBe('action');
        button.value = 'publish';
        expect(controlOf(button).value).toBe('publish');
        controlOf(button).click();
        expect(submitted.get('action')).toBe('publish');
    });

    it('submits a form it names by id without validating through an authored formnovalidate', () => {
        const form = document.createElement('form');
        form.id = 'ltc-button-outside-form';
        form.innerHTML = '<input name="title" required>';
        document.body.append(form);
        hosts.push(form);
        const button = mount(`<ltc-button form="${form.id}" name="action" value="draft">
            <button type="submit" formnovalidate>Save draft</button></ltc-button>`);
        let submitted;
        form.addEventListener('submit', event => {
            event.preventDefault();
            submitted = new FormData(form, event.submitter);
        });

        expect(button.form).toBe(form);
        button.click();
        expect(submitted.get('action')).toBe('draft');
    });

    it('forwards role and tabIndex to its native button without touching the host', () => {
        const button = mount('<ltc-button>Save</ltc-button>');
        const control = controlOf(button);

        button.role = 'menuitem';
        button.tabIndex = -1;

        expect(control.getAttribute('role')).toBe('menuitem');
        expect(control.getAttribute('tabindex')).toBe('-1');
        expect(button.role).toBe('menuitem');
        expect(button.tabIndex).toBe(-1);
        expect(button.hasAttribute('role')).toBeFalse();
        expect(button.hasAttribute('tabindex')).toBeFalse();
    });

    it('carries role and tabIndex set before it builds to an authored button', () => {
        const button = document.createElement('ltc-button');
        button.innerHTML = '<button>Save</button>';
        button.role = 'menuitem';
        button.tabIndex = -1;
        const host = document.createElement('div');
        host.append(button);
        document.body.append(host);
        hosts.push(host);

        expect(controlOf(button).getAttribute('role')).toBe('menuitem');
        expect(controlOf(button).tabIndex).toBe(-1);
        expect(button.hasAttribute('role')).toBeFalse();
    });

    describe('with href', () => {
        function linkOf(button) {
            return button.querySelector(':scope > a');
        }

        it('wraps a native link at its href', () => {
            const button = mount('<ltc-button href="/sets" aria-label="Open sets">Sets</ltc-button>');
            const link = linkOf(button);

            expect(controlOf(button)).toBeNull();
            expect(button.control).toBe(link);
            expect(link.getAttribute('href')).toBe('/sets');
            expect(link.getAttribute('aria-label')).toBe('Open sets');
            expect(link.hasAttribute('type')).toBeFalse();
            expect(link.querySelector('[data-slot="body"]').textContent).toBe('Sets');
            button.href = '/cards';
            expect(link.getAttribute('href')).toBe('/cards');
        });

        it('keeps the link from navigating while disabled', () => {
            const button = mount('<ltc-button href="#ltc-button-link" disabled>Go</ltc-button>');
            const link = linkOf(button);
            let clicks = 0;
            button.addEventListener('click', () => clicks++);

            expect(link.hasAttribute('href')).toBeFalse();
            expect(link.getAttribute('role')).toBe('link');
            expect(link.getAttribute('aria-disabled')).toBe('true');
            link.click();
            expect(clicks).toBe(0);
            expect(location.hash).not.toBe('#ltc-button-link');

            button.disabled = false;
            expect(link.getAttribute('href')).toBe('#ltc-button-link');
            expect(link.hasAttribute('role')).toBeFalse();
            expect(link.hasAttribute('aria-disabled')).toBeFalse();
            link.addEventListener('click', event => event.preventDefault());
            link.click();
            expect(clicks).toBe(1);
        });

        it('keeps a role it was given while toggling disabled', () => {
            const button = mount('<ltc-button href="#docs">Docs</ltc-button>');
            const link = linkOf(button);
            button.role = 'menuitem';

            button.disabled = true;
            expect(link.getAttribute('role')).toBe('menuitem');
            button.disabled = false;
            expect(link.getAttribute('role')).toBe('menuitem');
        });

        it('carries a loading spinner and caret into the link', () => {
            const button = mount('<ltc-button href="/sets" loading caret>Sets</ltc-button>');
            const link = linkOf(button);

            expect(link.querySelector(':scope > .ltc-loading-spinner')).not.toBeNull();
            expect(link.querySelector(':scope > .ltc-caret')).not.toBeNull();
            expect(link.getAttribute('aria-disabled')).toBe('true');
            button.loading = false;
            expect(link.getAttribute('href')).toBe('/sets');
        });

        it('replaces an icon button with an icon link', () => {
            const button = mount(`<ltc-button variant="icon" href="/settings" aria-label="Settings">
                <ltc-icon library="core" name="close"></ltc-icon>
            </ltc-button>`);
            const link = linkOf(button);

            expect(link.getAttribute('aria-label')).toBe('Settings');
            expect(link.querySelector('.ltc-icon')).not.toBeNull();
            expect(getComputedStyle(link).textDecorationLine).toBe('none');
            expect(getComputedStyle(link).display).toBe('flex');
            button.focus();
            expect(document.activeElement).toBe(link);
        });

        it('stays outside any form', () => {
            const form = document.createElement('form');
            form.innerHTML = '<ltc-button href="/sets" type="submit">Sets</ltc-button>';
            document.body.append(form);
            hosts.push(form);
            const button = form.querySelector('ltc-button');

            expect(button.form).toBeNull();
        });

        it('chooses its control once, from href when it builds', () => {
            const button = mount('<ltc-button>Save</ltc-button>');
            button.href = '/sets';

            expect(controlOf(button)).not.toBeNull();
            expect(linkOf(button)).toBeNull();
            button.remove();
            document.body.append(button);
            expect(button.querySelectorAll(':scope > :is(a, button)').length).toBe(1);
            button.remove();
        });
    });

    describe('with an authored link', () => {
        function linkOf(button) {
            return button.querySelector(':scope > a');
        }

        it('adopts the link and keeps its native attributes', () => {
            const button = mount(`<ltc-button color="primary" aria-label="Export sets">
                <a href="/sets.csv" target="_blank" rel="noopener" download="sets.csv" hreflang="en"
                    referrerpolicy="no-referrer"><ltc-icon data-slot="prefix" library="core"
                    name="check"></ltc-icon>Export</a>
            </ltc-button>`);
            const link = linkOf(button);

            expect(button.control).toBe(link);
            expect(button.querySelectorAll(':scope > :is(a, button)').length).toBe(1);
            expect(link.target).toBe('_blank');
            expect(link.rel).toBe('noopener');
            expect(link.download).toBe('sets.csv');
            expect(link.hreflang).toBe('en');
            expect(link.referrerPolicy).toBe('no-referrer');
            expect(link.getAttribute('aria-label')).toBe('Export sets');
            expect(link.hasAttribute('type')).toBeFalse();
            expect(link.firstElementChild.dataset.slot).toBe('prefix');
            expect(link.querySelector(':scope > [data-slot="body"]').textContent.trim()).toBe('Export');
            expect(button.text).toBe('Export');
            expect(getComputedStyle(link).display).toBe('flex');
        });

        it('collects slotted host children into the link', () => {
            const button = mount(`<ltc-button><a href="/sets">Sets</a><ltc-icon
                data-slot="suffix" library="core" name="check"></ltc-icon></ltc-button>`);
            const link = linkOf(button);

            expect([...button.children]).toEqual([link]);
            expect(link.lastElementChild.dataset.slot).toBe('suffix');
        });

        it('restores its own address when it is enabled again', () => {
            const button = mount('<ltc-button disabled><a href="#ltc-button-authored">Go</a></ltc-button>');
            const link = linkOf(button);
            let clicks = 0;
            button.addEventListener('click', () => clicks++);

            expect(link.hasAttribute('href')).toBeFalse();
            expect(link.getAttribute('aria-disabled')).toBe('true');
            link.click();
            expect(clicks).toBe(0);
            button.disabled = false;
            expect(link.getAttribute('href')).toBe('#ltc-button-authored');
            button.href = '#ltc-button-host';
            expect(link.getAttribute('href')).toBe('#ltc-button-host');
        });

        it('keeps a single link across reconnects', () => {
            const button = mount('<ltc-button><a href="/sets">Sets</a></ltc-button>');
            const link = linkOf(button);
            button.remove();
            document.body.append(button);

            expect([...button.children]).toEqual([link]);
            expect(link.querySelectorAll('[data-slot="body"]').length).toBe(1);
            button.remove();
        });
    });

    describe('with an authored button', () => {
        it('adopts the button and submits with its native attributes', () => {
            const form = document.createElement('form');
            form.innerHTML = `<ltc-button color="primary"><button type="submit" name="action"
                value="publish" formmethod="post" formnovalidate>Publish</button></ltc-button>`;
            document.body.append(form);
            hosts.push(form);
            const button = form.querySelector('ltc-button');
            const control = controlOf(button);
            let submitted;
            form.addEventListener('submit', event => {
                event.preventDefault();
                submitted = new FormData(form, event.submitter);
            });

            expect(button.control).toBe(control);
            expect(button.querySelectorAll(':scope > button').length).toBe(1);
            expect(button.type).toBe('submit');
            expect(control.formMethod).toBe('post');
            expect(button.form).toBe(form);
            expect(control.querySelector(':scope > [data-slot="body"]').textContent).toBe('Publish');
            control.click();
            expect(submitted.get('action')).toBe('publish');
        });

        it('defaults the adopted button to type button and fills in host attributes', () => {
            const button = mount(`<ltc-button name="mode" aria-label="Toggle mode" disabled>
                <button value="dark">Dark</button></ltc-button>`);
            const control = controlOf(button);

            expect(control.type).toBe('button');
            expect(control.name).toBe('mode');
            expect(control.value).toBe('dark');
            expect(control.getAttribute('aria-label')).toBe('Toggle mode');
            expect(control.disabled).toBeTrue();
            button.disabled = false;
            button.value = 'light';
            expect(control.disabled).toBeFalse();
            expect(control.value).toBe('light');
        });

        it('applies properties set before it upgrades to the adopted button', () => {
            const button = document.createElement('ltc-button');
            button.type = 'submit';
            button.innerHTML = '<button>Save</button>';
            const host = document.createElement('div');
            host.append(button);
            document.body.append(host);
            hosts.push(host);

            expect(controlOf(button).type).toBe('submit');
        });
    });

    it('rounds its ends fully when pill is set', () => {
        const style = document.createElement('style');
        style.textContent = geometryStyles;
        document.head.append(style);
        const button = mount('<ltc-button>Square</ltc-button>');
        const squared = parseFloat(getComputedStyle(controlOf(button)).borderTopLeftRadius);

        button.pill = true;
        expect(button.hasAttribute('pill')).toBeTrue();
        const rounded = parseFloat(getComputedStyle(controlOf(button)).borderTopLeftRadius);
        expect(rounded).toBeGreaterThan(squared);
        style.remove();
    });

    it('keeps buttons with prefix and suffix icons aligned in a row', async () => {
        const style = document.createElement('style');
        style.textContent = `${geometryStyles}\n${typographyStyles}`;
        document.head.append(style);
        const row = mount(`<ltc-button>Plain</ltc-button>
            <ltc-button><ltc-icon data-slot="prefix" library="core" name="check"></ltc-icon>Prefix</ltc-button>
            <ltc-button>Suffix<ltc-icon data-slot="suffix" library="core" name="check"></ltc-icon></ltc-button>`)
            .parentElement;
        await new Promise(requestAnimationFrame);
        const buttons = [...row.querySelectorAll('ltc-button')].map(controlOf);
        const tops = buttons.map(button => button.getBoundingClientRect().top);

        expect(tops[1]).toBeCloseTo(tops[0], 1);
        expect(tops[2]).toBeCloseTo(tops[0], 1);
        for (const button of buttons.slice(1)) {
            const box = button.getBoundingClientRect();
            const glyph = button.querySelector('svg').getBoundingClientRect();
            const offset = (glyph.top + glyph.bottom) / 2 - (box.top + box.bottom) / 2;
            expect(Math.abs(offset)).toBeLessThan(0.5);
        }
        style.remove();
    });

    it('centers an icon placed in the default body slot', async () => {
        const style = document.createElement('style');
        style.textContent = `${geometryStyles}\n${typographyStyles}`;
        document.head.append(style);
        const button = controlOf(mount('<ltc-button aria-label="Check"><ltc-icon library="core" name="check"></ltc-icon></ltc-button>'));
        await new Promise(requestAnimationFrame);
        const box = button.getBoundingClientRect();
        const glyph = button.querySelector('svg').getBoundingClientRect();
        const offset = (glyph.top + glyph.bottom) / 2 - (box.top + box.bottom) / 2;

        expect(Math.abs(offset)).toBeLessThan(0.5);
        style.remove();
    });

    it('keeps icon-variant button icons at the inherited font size', async () => {
        const style = document.createElement('style');
        style.textContent = `${geometryStyles}\n${typographyStyles}`;
        document.head.append(style);
        const button = mount('<ltc-button variant="icon" style="font-size: 24px;"><ltc-icon library="core" name="check"></ltc-icon></ltc-button>');
        await new Promise(requestAnimationFrame);
        const icon = button.querySelector('ltc-icon');

        expect(parseFloat(getComputedStyle(icon).fontSize)).toBeCloseTo(24, 1);
        style.remove();
    });

    it('aligns icon-variant buttons with neighboring buttons in a row', async () => {
        const style = document.createElement('style');
        style.textContent = `${geometryStyles}\n${typographyStyles}`;
        document.head.append(style);
        const row = mount(`<ltc-button>Button</ltc-button>
            <ltc-button variant="icon" aria-label="Record" style="font-size: 1.5rem;">
                <ltc-icon library="core" name="record-circle"></ltc-icon>
            </ltc-button>`).parentElement;
        await new Promise(requestAnimationFrame);
        const [regular, iconButton] = [...row.querySelectorAll('ltc-button')].map(controlOf);
        const regularBox = regular.getBoundingClientRect();
        const iconBox = iconButton.getBoundingClientRect();
        const regularMid = (regularBox.top + regularBox.bottom) / 2;
        const iconMid = (iconBox.top + iconBox.bottom) / 2;

        expect(Math.abs(iconMid - regularMid)).toBeLessThan(1.5);
        style.remove();
    });

    it('puts button labels on the surrounding text baseline at every size', async () => {
        const style = document.createElement('style');
        style.textContent = `${geometryStyles}\n${typographyStyles}`;
        document.head.append(style);
        const textBottom = node => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return range.getBoundingClientRect().bottom;
        };
        for (const size of ['small', 'medium', 'large']) {
            const row = mount(`<ltc-button size="${size}"><ltc-icon data-slot="prefix" library="core" name="check"></ltc-icon>Label</ltc-button>`)
                .parentElement;
            await new Promise(requestAnimationFrame);
            const button = controlOf(row.querySelector('ltc-button'));
            const label = [...button.querySelector('[data-slot="body"]').childNodes].find(node => node.nodeType === Node.TEXT_NODE);
            const reference = document.createElement('span');
            reference.style.font = getComputedStyle(button).font;
            reference.textContent = 'Label';
            row.append(' ', reference);

            expect(textBottom(label)).withContext(size).toBeCloseTo(textBottom(reference.firstChild), 0);
        }
        style.remove();
    });

    it('renders the caret as a core ltc-icon', async () => {
        const button = mount('<ltc-button caret>Options</ltc-button>');
        await new Promise(requestAnimationFrame);
        const caret = controlOf(button).querySelector(':scope > .ltc-caret');

        expect(caret?.tagName).toBe('LTC-ICON');
        expect(caret.getAttribute('library')).toBe('core');
        expect(caret.getAttribute('name')).toBe('caret');
        expect(caret.getAttribute('aria-hidden')).toBe('true');
        expect(caret.querySelector('svg')).not.toBeNull();
    });

    it('shows a pointer cursor over an enabled native button', () => {
        const enabled = controlOf(mount('<ltc-button>Save</ltc-button>'));
        expect(getComputedStyle(enabled).cursor).toBe('pointer');
        const disabled = controlOf(mount('<ltc-button disabled>Save</ltc-button>'));
        expect(getComputedStyle(disabled).cursor).toBe('not-allowed');
    });

    it('forwards autofocus to the native button', () => {
        const button = mount('<ltc-button autofocus>Save</ltc-button>');
        expect(button.autofocus).toBeTrue();
        expect(controlOf(button).autofocus).toBeTrue();

        button.autofocus = false;
        expect(controlOf(button).autofocus).toBeFalse();
    });

    describe('variant styles', () => {
        const COLORS = `
            --ltc-color-neutral-0: rgb(0, 0, 1);
            --ltc-color-primary-600: rgb(0, 0, 2);
            --ltc-color-primary-500: rgb(0, 0, 3);
            --ltc-color-danger-600: rgb(0, 0, 4);
            --ltc-color-neutral-400: rgb(0, 0, 5);
            --ltc-color-neutral-700: rgb(0, 0, 6);
            --ltc-color-primary-50: rgb(0, 0, 7);
            --ltc-color-primary-300: rgb(0, 0, 8);
            --ltc-color-primary-700: rgb(0, 0, 9);`;

        function mountStyled(attributes) {
            const button = mount(`<ltc-button ${attributes}>Text</ltc-button>`);
            button.parentElement.style.cssText = COLORS;
            return controlOf(button);
        }

        it('gives default text buttons the primary color', () => {
            for (const attributes of ['variant="text"', 'variant="text" color="default"']) {
                const control = mountStyled(attributes);
                expect(getComputedStyle(control).color).toBe('rgb(0, 0, 2)');
                control.setAttribute('aria-expanded', 'true');
                expect(getComputedStyle(control).color).toBe('rgb(0, 0, 3)');
            }
        });

        it('keeps the semantic color of colored text buttons', () => {
            const control = mountStyled('variant="text" color="danger"');
            expect(getComputedStyle(control).color).toBe('rgb(0, 0, 4)');
        });

        it('gives default outline buttons a visible border and text', () => {
            for (const attributes of ['variant="outline"', 'variant="outline" color="default"']) {
                const control = mountStyled(attributes);
                const style = getComputedStyle(control);
                expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
                expect(style.borderColor).toBe('rgb(0, 0, 5)');
                expect(style.color).toBe('rgb(0, 0, 6)');
                control.setAttribute('aria-expanded', 'true');
                expect(style.backgroundColor).toBe('rgb(0, 0, 7)');
                expect(style.borderColor).toBe('rgb(0, 0, 8)');
                expect(style.color).toBe('rgb(0, 0, 9)');
            }
        });

        it('keeps the semantic color of colored outline buttons', () => {
            const control = mountStyled('variant="outline" color="danger"');
            const style = getComputedStyle(control);
            expect(style.borderColor).toBe('rgb(0, 0, 4)');
            expect(style.color).toBe('rgb(0, 0, 4)');
            control.setAttribute('aria-expanded', 'true');
            expect(style.backgroundColor).toBe('rgb(0, 0, 4)');
            expect(style.color).toBe('rgb(0, 0, 1)');
        });

        it('sizes text buttons like solid buttons', () => {
            const text = mountStyled('variant="text"');
            const solid = mountStyled('variant="solid"');
            expect(getComputedStyle(text).borderWidth).toBe('1px');
            expect(text.offsetWidth).toBe(solid.offsetWidth);
            expect(text.offsetHeight).toBe(solid.offsetHeight);
        });

        it('sizes icon buttons to their content and padding at every size', () => {
            for (const size of ['small', 'medium', 'large']) {
                const control = mountStyled(`variant="icon" size="${size}"`);
                const button = control.parentElement;
                button.style.setProperty('--ltc-button-icon-padding', '3px');
                const content = document.createElement('div');
                content.style.cssText = 'width: 10px; height: 10px';
                button.querySelector('[data-slot="body"]').replaceChildren(content);
                expect(control.offsetHeight).toBe(16);
                expect(control.offsetWidth).toBe(16);
            }
        });
    });
});
