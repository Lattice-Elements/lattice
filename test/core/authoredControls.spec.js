import '../../src/all.js';

describe('authored native controls', () => {
    let fixture;

    function mount(markup) {
        fixture = document.createElement('div');
        fixture.innerHTML = markup;
        document.body.append(fixture);
        return fixture.firstElementChild;
    }

    afterEach(() => fixture?.remove());

    it('adopts an input inside ltc-input and keeps its native attributes', () => {
        const field = mount(`<ltc-input label="Email" name="email" clearable>
            <input type="email" autocomplete="email" inputmode="email" value="ada@example.com">
        </ltc-input>`);
        const input = field.querySelector('input');

        expect(field.control).toBe(input);
        expect(field.querySelectorAll('input').length).toBe(1);
        expect(input.parentElement.classList).toContain('ltc-input-box');
        expect(input.getAttribute('autocomplete')).toBe('email');
        expect(input.getAttribute('inputmode')).toBe('email');
        expect(input.name).toBe('email');
        expect(field.type).toBe('email');
        expect(field.value).toBe('ada@example.com');
        expect(field.querySelector('label').htmlFor).toBe(input.id);
        expect(field.querySelector('.ltc-input-clear').hidden).toBeFalse();
        field.value = 'grace@example.com';
        expect(input.value).toBe('grace@example.com');
    });

    it('carries a value set before connecting to the adopted input', () => {
        const field = document.createElement('ltc-input');
        field.value = 'typed';
        field.innerHTML = '<input value="initial">';
        fixture = document.createElement('div');
        fixture.append(field);
        document.body.append(fixture);

        const input = field.querySelector('input');
        expect(input.value).toBe('typed');
        expect(input.defaultValue).toBe('initial');
    });

    it('adopts a textarea inside ltc-textarea with its content as the default value', () => {
        const field = mount(`<ltc-textarea label="Notes" rows="2"><textarea wrap="hard"
            maxlength="40">Draft</textarea></ltc-textarea>`);
        const textarea = field.querySelector('textarea');

        expect(field.control).toBe(textarea);
        expect(field.querySelectorAll('textarea').length).toBe(1);
        expect(textarea.wrap).toBe('hard');
        expect(field.maxlength).toBe(40);
        expect(field.value).toBe('Draft');
        expect(field.querySelector('label').htmlFor).toBe(textarea.id);
    });

    it('adopts a checkbox inside ltc-checkbox and labels it with the remaining content', () => {
        const box = mount(`<ltc-checkbox><input type="checkbox" name="terms" value="yes"
            checked>I agree</ltc-checkbox>`);
        const input = box.querySelector('input');
        const body = box.querySelector(':scope > label[data-slot="body"]');

        expect(box.control).toBe(input);
        expect(input.parentElement).toBe(body);
        expect(body.textContent.trim()).toBe('I agree');
        expect(box.checked).toBeTrue();
        expect(box.hasAttribute('checked')).toBeTrue();
        input.click();
        expect(box.checked).toBeFalse();
    });

    it('carries checked and indeterminate set before connecting to the adopted checkbox', () => {
        const box = document.createElement('ltc-checkbox');
        box.indeterminate = true;
        box.innerHTML = '<input type="checkbox">Partial';
        fixture = document.createElement('div');
        fixture.append(box);
        document.body.append(fixture);

        expect(box.querySelector('input').indeterminate).toBeTrue();
    });

    it('adopts a radio inside ltc-radio within a group', () => {
        const group = mount(`<ltc-radio-group name="plan" value="pro">
            <ltc-radio value="free"><input type="radio" value="free">Free</ltc-radio>
            <ltc-radio value="pro"><input type="radio" value="pro">Pro</ltc-radio>
        </ltc-radio-group>`);
        const inputs = [...group.querySelectorAll('input')];

        expect(inputs.length).toBe(2);
        expect(group.querySelectorAll('ltc-radio')[1].control).toBe(inputs[1]);
        expect(inputs[1].checked).toBeTrue();
        expect(inputs.every(input => input.parentElement.localName === 'label')).toBeTrue();
    });

    it('adopts a range input inside ltc-range and places it in the box', () => {
        const range = mount(`<ltc-range label="Volume"><input type="range" min="0" max="10"
            step="2" value="4"></ltc-range>`);
        const input = range.querySelector('input');

        expect(range.control).toBe(input);
        expect(range.querySelectorAll('input').length).toBe(1);
        expect(input.parentElement.classList).toContain('ltc-range-box');
        expect(range.value).toBe(4);
        expect(range.step).toBe(2);
    });

    it('adopts a details element with its summary inside ltc-details', () => {
        const details = mount(`<ltc-details><details name="faq" open><summary>Shipping</summary>
            Ships in two days.</details></ltc-details>`);
        const native = details.querySelector('details');
        const summary = native.querySelector(':scope > summary');

        expect(details.presenter.control).toBe(native);
        expect(details.querySelectorAll('details, summary').length).toBe(2);
        expect(native.name).toBe('faq');
        expect(details.open).toBeTrue();
        expect(details.hasAttribute('open')).toBeTrue();
        expect(summary.textContent).toContain('Shipping');
        expect(summary.querySelector('.ltc-chevron')).not.toBeNull();
        expect(native.querySelector(':scope > [data-slot="body"]').textContent.trim())
            .toBe('Ships in two days.');
        details.open = false;
        expect(native.open).toBeFalse();
    });

    it('keeps a single adopted control across reconnects', () => {
        const field = mount('<ltc-input><input name="q"></ltc-input>');
        const input = field.querySelector('input');
        field.remove();
        fixture.append(field);

        expect(field.querySelectorAll('input').length).toBe(1);
        expect(field.control).toBe(input);
    });
});
