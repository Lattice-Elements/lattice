import '../../src/all.js';
import colorStyles from '../../src/theme/colors.css';
import themeRoleStyles from '../../src/theme/theme-roles.css';

describe('ltc-radio-group', () => {
    let container;
    let group;

    const RADIOS = `
        <ltc-radio value="small">Small</ltc-radio>
        <ltc-radio value="medium">Medium</ltc-radio>
        <ltc-radio value="large" disabled>Large</ltc-radio>`;

    function mount(attributes = '', inner = RADIOS, wrapper = 'div') {
        container = document.createElement(wrapper);
        container.innerHTML = `<ltc-radio-group ${attributes}>${inner}</ltc-radio-group>`;
        document.body.append(container);
        group = container.querySelector('ltc-radio-group');
        return group;
    }

    function radio(value) {
        return group.querySelector(`ltc-radio[value="${value}"]`);
    }

    function input(value) {
        return radio(value).querySelector('input[type="radio"]');
    }

    afterEach(() => container?.remove());

    it('is a radio group labelled by its label attribute', () => {
        mount('label="Size"');
        const labelId = group.getAttribute('aria-labelledby');

        expect(group.getAttribute('role')).toBe('radiogroup');
        expect(document.getElementById(labelId).textContent.trim()).toBe('Size');

        group.label = 'Shirt size';
        expect(document.getElementById(labelId).textContent.trim()).toBe('Shirt size');
    });

    it('accepts a label slot and describes itself with help text', () => {
        mount('', `<span data-slot="label">Size</span>${RADIOS}
            <span data-slot="help-text">Pick one.</span>`);

        const label = document.getElementById(group.getAttribute('aria-labelledby'));
        const help = document.getElementById(group.getAttribute('aria-describedby'));
        expect(label.textContent.trim()).toBe('Size');
        expect(help.textContent).toBe('Pick one.');
    });

    it('lets the label slot take precedence over the label attribute', () => {
        mount('label="Fallback"', `<span data-slot="label">Shirt size</span>${RADIOS}`);

        const label = document.getElementById(group.getAttribute('aria-labelledby'));
        expect(label.textContent.trim()).toBe('Shirt size');

        group.label = 'Updated';
        expect(label.textContent.trim()).toBe('Shirt size');
    });

    it('leaves an unlabelled group without aria-labelledby', () => {
        mount();

        expect(group.hasAttribute('aria-labelledby')).toBeFalse();
    });

    it('gives its radios its name inside a form', () => {
        mount('name="size"', RADIOS, 'form');

        expect(input('small').name).toBe('size');
        expect(input('medium').name).toBe('size');
    });

    it('keeps same-named groups outside a form independent', () => {
        mount('name="size" value="small"');
        const first = group;
        const firstName = input('small').name;
        const outer = container;
        mount('name="size" value="small"');

        expect(input('small').name).toBe(input('medium').name);
        expect(input('small').name).not.toBe(firstName);
        expect(first.querySelector('input').checked).toBeTrue();
        expect(input('small').checked).toBeTrue();
        outer.remove();
    });

    it('renames its radios when moved into or out of a form', () => {
        mount('name="size"');
        const form = document.createElement('form');
        document.body.append(form);

        form.append(group);
        expect(input('small').name).toBe('size');

        container.append(group);
        expect(input('small').name).not.toBe('size');
        form.remove();
    });

    it('checks the radio matching its value', () => {
        mount('value="medium"');
        expect(input('medium').checked).toBeTrue();
        expect(radio('medium').checked).toBeTrue();

        group.value = 'small';
        expect(input('small').checked).toBeTrue();
        expect(input('medium').checked).toBeFalse();
    });

    it('starts from a value property set before connecting', () => {
        container = document.createElement('div');
        group = document.createElement('ltc-radio-group');
        group.value = 'medium';
        group.innerHTML = RADIOS;
        container.append(group);
        document.body.append(container);

        expect(input('medium').checked).toBeTrue();
    });

    it('takes the value of a radio the user checks, before group listeners run', () => {
        mount();
        const seen = [];
        group.addEventListener('input', () => seen.push(['input', group.value]));
        group.addEventListener('change', () => seen.push(['change', group.value]));

        input('medium').click();

        expect(group.value).toBe('medium');
        expect(group.getAttribute('value')).toBe('medium');
        expect(seen).toEqual([['input', 'medium'], ['change', 'medium']]);
    });

    it('manages radios wrapped in layout elements', () => {
        mount('name="size" value="medium"', `<div>${RADIOS}</div>`, 'form');
        expect(input('small').name).toBe('size');
        expect(input('medium').checked).toBeTrue();

        group.value = 'small';
        expect(input('small').checked).toBeTrue();

        input('medium').click();
        expect(group.value).toBe('medium');
    });

    it('disables radios on their own or all at once', () => {
        mount();
        expect(input('large').disabled).toBeTrue();
        expect(input('small').matches(':disabled')).toBeFalse();

        group.disabled = true;
        expect(input('small').matches(':disabled')).toBeTrue();

        group.disabled = false;
        expect(input('small').matches(':disabled')).toBeFalse();
    });

    it('submits, validates, and resets inside a form', async () => {
        mount('name="size" value="small" required', RADIOS, 'form');
        const form = container;

        expect(new FormData(form).get('size')).toBe('small');

        group.value = null;
        expect(form.checkValidity()).toBeFalse();

        input('medium').click();
        expect(form.checkValidity()).toBeTrue();
        expect(new FormData(form).get('size')).toBe('medium');

        form.reset();
        await Promise.resolve();
        expect(group.value).toBe('small');
        expect(input('small').checked).toBeTrue();
    });

    it('submits and resets with a form it names by id from outside it', async () => {
        const form = document.createElement('form');
        form.id = 'ltc-radio-group-outside-form';
        document.body.append(form);
        mount(`name="size" value="small" form="${form.id}"`);

        expect(group.form).toBe(form);
        expect(input('small').form).toBe(form);
        expect(new FormData(form).get('size')).toBe('small');
        input('medium').click();
        expect(new FormData(form).get('size')).toBe('medium');
        form.reset();
        await Promise.resolve();
        expect(group.value).toBe('small');

        group.form = null;
        expect(group.hasAttribute('form')).toBeFalse();
        expect(input('small').form).toBeNull();
        expect(new FormData(form).has('size')).toBeFalse();
        form.remove();
    });

    it('focuses its checked radio, or else its first enabled radio', () => {
        mount('', `
            <ltc-radio value="small" disabled>Small</ltc-radio>
            <ltc-radio value="medium">Medium</ltc-radio>
            <ltc-radio value="large">Large</ltc-radio>`);

        group.focus();
        expect(document.activeElement).toBe(input('medium'));

        group.value = 'large';
        group.focus({ preventScroll: true });
        expect(document.activeElement).toBe(input('large'));
    });

    it('builds once across reconnects', () => {
        mount('label="Size" value="small"');

        group.remove();
        container.append(group);

        expect(group.querySelectorAll('fieldset').length).toBe(1);
        expect(group.querySelectorAll('input').length).toBe(3);
        expect(input('small').checked).toBeTrue();
    });

    it('lays button radios out in a row', () => {
        mount('', `
            <ltc-radio variant="button" value="small">Small</ltc-radio>
            <ltc-radio variant="button" value="medium">Medium</ltc-radio>`);
        const [first, second] = group.querySelectorAll('ltc-radio');

        expect(second.getBoundingClientRect().top).toBe(first.getBoundingClientRect().top);
        expect(second.getBoundingClientRect().left).toBeGreaterThan(first.getBoundingClientRect().left);
    });

    it('stacks plain radios', () => {
        mount();
        const [first, second] = group.querySelectorAll('ltc-radio');

        expect(second.getBoundingClientRect().top).toBeGreaterThan(first.getBoundingClientRect().top);
    });

    it('draws the checked button radio with its own surface color', () => {
        const style = document.createElement('style');
        style.textContent = `${colorStyles}\n${themeRoleStyles}`;
        document.head.append(style);
        mount('value="medium"', `
            <ltc-radio variant="button" value="small">Small</ltc-radio>
            <ltc-radio variant="button" value="medium">Medium</ltc-radio>`);
        container.className = 'ltc-theme-light';
        const surface = value => radio(value).querySelector('label > [data-slot="body"]');
        const background = value => getComputedStyle(surface(value)).backgroundColor;
        const checkedBackground = background('medium');

        expect(checkedBackground).not.toBe(background('small'));
        radio('small').click();
        expect(background('small')).toBe(checkedBackground);
        expect(background('medium')).not.toBe(checkedBackground);
        style.remove();
    });
});

describe('ltc-radio', () => {
    let container;

    afterEach(() => container.remove());

    it('wraps a native radio inside its label, with prefix and suffix around the text', () => {
        container = document.createElement('div');
        container.innerHTML = `<ltc-radio value="a">
            <span data-slot="suffix">S</span>Label<span data-slot="prefix">P</span>
        </ltc-radio>`;
        document.body.append(container);
        const label = container.querySelector('ltc-radio > label');

        expect(label.firstElementChild.type).toBe('radio');
        expect(label.firstElementChild.value).toBe('a');
        expect(label.textContent.replace(/\s+/g, '')).toBe('PLabelS');
    });

    it('treats pill as a boolean attribute', () => {
        container = document.createElement('div');
        container.innerHTML = '<ltc-radio variant="button" value="a">A</ltc-radio>';
        document.body.append(container);
        const radio = container.firstElementChild;

        radio.pill = true;
        expect(radio.getAttribute('pill')).toBe('');
        expect(radio.pill).toBeTrue();

        radio.pill = false;
        expect(radio.hasAttribute('pill')).toBeFalse();
        expect(radio.pill).toBeFalse();
    });

    it('groups natively with radios of the same name outside a group', () => {
        container = document.createElement('div');
        container.innerHTML = `
            <ltc-radio name="loose" value="a">A</ltc-radio>
            <ltc-radio name="loose" value="b">B</ltc-radio>`;
        document.body.append(container);
        const [a, b] = container.querySelectorAll('input');

        a.click();
        b.click();

        expect(a.checked).toBeFalse();
        expect(b.checked).toBeTrue();
    });

    it('activates its native radio from click(), updating its group', () => {
        container = document.createElement('div');
        container.innerHTML = `<ltc-radio-group value="a">
            <ltc-radio value="a">A</ltc-radio>
            <ltc-radio value="b">B</ltc-radio>
            <ltc-radio value="c" disabled>C</ltc-radio>
        </ltc-radio-group>`;
        document.body.append(container);
        const group = container.firstElementChild;
        const [, b, c] = group.querySelectorAll('ltc-radio');
        const events = [];
        for (const type of ['click', 'input', 'change'])
            group.addEventListener(type, () => events.push(type));

        b.click();
        c.click();

        expect(b.checked).toBeTrue();
        expect(c.checked).toBeFalse();
        expect(group.value).toBe('b');
        expect(events).toEqual(['click', 'input', 'change']);
    });

    it('focuses and blurs the native radio input', () => {
        container = document.createElement('div');
        container.innerHTML = '<ltc-radio value="a">A</ltc-radio>';
        document.body.append(container);
        const radio = container.firstElementChild;

        radio.focus();
        expect(document.activeElement).toBe(radio.control);
        radio.blur();
        expect(document.activeElement).not.toBe(radio.control);
    });

    it('exposes constraint validation and form on the radio group', () => {
        container = document.createElement('form');
        container.innerHTML = `<ltc-radio-group name="choice" required>
            <ltc-radio value="a">A</ltc-radio>
            <ltc-radio value="b">B</ltc-radio>
        </ltc-radio-group>`;
        document.body.append(container);
        const group = container.firstElementChild;

        expect(group.form).toBe(container);
        expect(group.willValidate).toBeTrue();
        expect(group.checkValidity()).toBeFalse();
        expect(group.validity.valueMissing).toBeTrue();

        group.value = 'b';
        expect(group.checkValidity()).toBeTrue();

        group.setCustomValidity('Choose another option');
        expect(group.checkValidity()).toBeFalse();
        expect(group.validity.customError).toBeTrue();
        expect(group.validationMessage).toBe('Choose another option');
        expect(group.reportValidity()).toBeFalse();

        group.setCustomValidity('');
        expect(group.checkValidity()).toBeTrue();
        expect(group.validationMessage).toBe('');
    });
});
