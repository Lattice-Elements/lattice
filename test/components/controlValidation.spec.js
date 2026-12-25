import '../../src/all.js';

describe('validation methods on control-backed fields', () => {
    let container;

    afterEach(() => container?.remove());

    function mount(markup) {
        container = document.createElement('form');
        container.innerHTML = markup;
        document.body.append(container);
        return container.firstElementChild;
    }

    const fields = {
        'ltc-input': '<ltc-input required></ltc-input>',
        'ltc-textarea': '<ltc-textarea required></ltc-textarea>',
        'ltc-checkbox': '<ltc-checkbox required>Agree</ltc-checkbox>',
    };

    for (const [tag, markup] of Object.entries(fields)) {
        it(`forwards constraint validation from ${tag} to its native control`, () => {
            const el = mount(markup);
            const reported = jasmine.createSpy('invalid');
            el.addEventListener('invalid', reported, true);

            expect(el.checkValidity()).toBeFalse();
            expect(el.reportValidity()).toBeFalse();
            expect(reported).toHaveBeenCalled();
        });
    }

    const customValidityFields = {
        'ltc-input': '<ltc-input></ltc-input>',
        'ltc-textarea': '<ltc-textarea></ltc-textarea>',
        'ltc-checkbox': '<ltc-checkbox></ltc-checkbox>',
        'ltc-range': '<ltc-range></ltc-range>',
        'ltc-button': '<ltc-button type="submit"></ltc-button>',
    };

    for (const [tag, markup] of Object.entries(customValidityFields)) {
        it(`sets and clears a custom validity message on ${tag}`, () => {
            const el = mount(markup);

            el.setCustomValidity('Pick something else');
            expect(el.checkValidity()).toBeFalse();
            el.setCustomValidity('');
            expect(el.checkValidity()).toBeTrue();
        });
    }

    it('focuses, blurs, and clicks the native checkbox', () => {
        const el = mount('<ltc-checkbox>Agree</ltc-checkbox>');
        const input = el.querySelector('input');

        el.focus();
        expect(document.activeElement).toBe(input);
        el.blur();
        expect(document.activeElement).not.toBe(input);
        el.click();
        expect(el.checked).toBeTrue();
    });
});
