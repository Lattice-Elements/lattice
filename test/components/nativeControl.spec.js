import '../../src/all.js';

describe('native controls of control-backed fields', () => {
    let container;

    afterEach(() => container?.remove());

    function mount(markup) {
        container = document.createElement('form');
        container.innerHTML = markup;
        document.body.append(container);
        return container.firstElementChild;
    }

    const fields = {
        'ltc-input': ['<ltc-input required></ltc-input>', 'input'],
        'ltc-textarea': ['<ltc-textarea required></ltc-textarea>', 'textarea'],
        'ltc-checkbox': ['<ltc-checkbox required>Agree</ltc-checkbox>', 'input'],
        'ltc-radio': ['<ltc-radio value="a" required>A</ltc-radio>', 'input'],
        'ltc-range': ['<ltc-range></ltc-range>', 'input'],
        'ltc-button': ['<ltc-button type="submit">Save</ltc-button>', 'button'],
    };

    for (const [tag, [markup, controlTag]] of Object.entries(fields)) {
        it(`exposes constraint validation and form on ${tag} and its control`, () => {
            const el = mount(markup);
            const { control } = el;

            expect(control.localName).toBe(controlTag);
            expect(el.control).toBe(control);
            expect(el.form).toBe(container);
            expect(el.willValidate).toBe(control.willValidate);
            el.setCustomValidity('Pick something else');
            expect(el.checkValidity()).toBeFalse();
            expect(el.validity.customError).toBeTrue();
            expect(el.validationMessage).toBe('Pick something else');
            expect(el.reportValidity()).toBeFalse();
            el.setCustomValidity('');
            expect(el.validity.customError).toBeFalse();
            expect(el.validationMessage).toBe(control.validationMessage);
        });
    }

    it('reflects disabled to the host for control-backed fields', () => {
        for (const tag of ['ltc-input', 'ltc-textarea', 'ltc-checkbox', 'ltc-range']) {
            const el = mount(`<${tag}></${tag}>`);

            el.disabled = true;
            expect(el.hasAttribute('disabled')).toBeTrue();
            expect(el.control.disabled).toBeTrue();
            el.disabled = false;
            expect(el.hasAttribute('disabled')).toBeFalse();
            expect(el.control.disabled).toBeFalse();
            container.remove();
        }
    });

    it('reports required fields as invalid through the host and control', () => {
        const el = mount('<ltc-input required></ltc-input>');

        expect(el.checkValidity()).toBeFalse();
        expect(el.control.checkValidity()).toBeFalse();
        expect(container.checkValidity()).toBeFalse();
        el.value = 'Bolt';
        expect(el.checkValidity()).toBeTrue();
        expect(el.control.checkValidity()).toBeTrue();
    });

    it('focuses, blurs, and clicks the native checkbox', () => {
        const el = mount('<ltc-checkbox>Agree</ltc-checkbox>');

        el.focus();
        expect(document.activeElement).toBe(el.control);
        el.blur();
        expect(document.activeElement).not.toBe(el.control);
        el.click();
        expect(el.checked).toBeTrue();
    });
});
