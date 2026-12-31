import LatticeComponent from '../../src/core/LatticeComponent.js';
import InputPresenter from '../../src/components/input/InputPresenter.js';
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

    const validatingFields = {
        'ltc-input': ['<ltc-input required></ltc-input>', 'input'],
        'ltc-textarea': ['<ltc-textarea required></ltc-textarea>', 'textarea'],
        'ltc-checkbox': ['<ltc-checkbox required>Agree</ltc-checkbox>', 'input'],
        'ltc-radio': ['<ltc-radio value="a" required>A</ltc-radio>', 'input'],
        'ltc-range': ['<ltc-range></ltc-range>', 'input'],
    };

    const fields = {
        ...validatingFields,
        'ltc-button': ['<ltc-button type="submit">Save</ltc-button>', 'button'],
    };

    for (const [tag, [markup, controlTag]] of Object.entries(validatingFields)) {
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

    for (const [tag, [markup]] of Object.entries(fields)) {
        it(`joins a form by id through the form attribute on ${tag}`, () => {
            const el = mount(markup);
            const outside = document.createElement('form');
            outside.id = 'ltc-native-control-outside';
            document.body.append(outside);
            document.body.append(el);

            expect(el.form).toBeNull();
            el.setAttribute('form', outside.id);
            expect(el.control.getAttribute('form')).toBe(outside.id);
            expect(el.form).toBe(outside);
            expect(el.control.form).toBe(outside);
            el.form = null;
            expect(el.control.hasAttribute('form')).toBeFalse();
            expect(el.form).toBeNull();
            el.remove();
            outside.remove();
        });
    }

    it('forwards a form id assigned before upgrade', () => {
        const outside = document.createElement('form');
        outside.id = 'ltc-native-control-early';
        document.body.append(outside);
        const tag = 'ltc-test-input-form-replay';
        const input = document.createElement(tag);
        input.form = outside.id;
        customElements.define(tag, class extends LatticeComponent.present(InputPresenter) {});
        container = document.createElement('div');
        container.append(input);
        document.body.append(container);

        expect(input.form).toBe(outside);
        outside.remove();
    });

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
