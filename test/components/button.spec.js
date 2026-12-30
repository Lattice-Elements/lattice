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

    it('forwards form submission overrides to the native button', () => {
        const button = mount(`<ltc-button type="submit" formaction="/save" formmethod="post"
            formenctype="multipart/form-data" formtarget="_blank" formnovalidate>Save</ltc-button>`);
        const control = controlOf(button);

        expect(control.formAction).toContain('/save');
        expect(control.formMethod).toBe('post');
        expect(control.formEnctype).toBe('multipart/form-data');
        expect(control.formTarget).toBe('_blank');
        expect(control.formNoValidate).toBeTrue();
        expect(button.formNoValidate).toBeTrue();
        button.formNoValidate = false;
        button.formMethod = 'get';
        expect(control.hasAttribute('formnovalidate')).toBeFalse();
        expect(control.getAttribute('formmethod')).toBe('get');
        expect(button.formAction).toBe('/save');
    });

    it('submits a form it names by id without validating when formnovalidate is set', () => {
        const form = document.createElement('form');
        form.id = 'ltc-button-outside-form';
        form.innerHTML = '<input name="title" required>';
        document.body.append(form);
        hosts.push(form);
        const button = mount(`<ltc-button type="submit" form="${form.id}" formnovalidate
            name="action" value="draft">Save draft</ltc-button>`);
        let submitted;
        form.addEventListener('submit', event => {
            event.preventDefault();
            submitted = new FormData(form, event.submitter);
        });

        expect(button.form).toBe(form);
        button.click();
        expect(submitted.get('action')).toBe('draft');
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

    it('keeps buttons with prefix and suffix icons on the text baseline', async () => {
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
