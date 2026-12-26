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
        it(`exposes the native control of ${tag} for constraint validation`, () => {
            const el = mount(markup);
            const { control } = el;

            expect(control.localName).toBe(controlTag);
            expect(control.form).toBe(container);
            control.setCustomValidity('Pick something else');
            expect(control.checkValidity()).toBeFalse();
            control.setCustomValidity('');
            expect(el.control).toBe(control);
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

    it('reports required fields as invalid through their controls', () => {
        const el = mount('<ltc-input required></ltc-input>');

        expect(el.control.checkValidity()).toBeFalse();
        expect(container.checkValidity()).toBeFalse();
        el.value = 'Bolt';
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
