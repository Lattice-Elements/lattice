import '../../src/all.js';

describe('ltc-option', () => {
    const hosts = [];

    function mount(markup) {
        const host = document.createElement('div');
        host.innerHTML = markup;
        document.body.append(host);
        hosts.push(host);
        return host.querySelector('ltc-option');
    }

    afterEach(() => {
        for (const host of hosts.splice(0)) host.remove();
    });

    it('is an option whose selection is reflected in aria-selected', () => {
        const option = mount('<ltc-option value="gold">Gold</ltc-option>');

        expect(option.getAttribute('role')).toBe('option');
        expect(option.getAttribute('aria-selected')).toBe('false');

        option.selected = true;

        expect(option.hasAttribute('selected')).toBeTrue();
        expect(option.getAttribute('aria-selected')).toBe('true');
    });

    it('reads selected and disabled from attributes present at upgrade', () => {
        const option = mount('<ltc-option value="gold" selected disabled>Gold</ltc-option>');

        expect(option.selected).toBeTrue();
        expect(option.disabled).toBeTrue();
        expect(option.getAttribute('aria-selected')).toBe('true');
        expect(option.getAttribute('aria-disabled')).toBe('true');
    });

    it('applies properties set before it connects', () => {
        const option = document.createElement('ltc-option');
        option.selected = true;
        option.value = 'gold';
        const host = document.createElement('div');
        host.append(option);
        document.body.append(host);
        hosts.push(host);

        expect(option.getAttribute('aria-selected')).toBe('true');
        expect(option.getAttribute('value')).toBe('gold');
    });

    it('emits ltc-select on click unless disabled', () => {
        const option = mount('<ltc-option value="gold">Gold</ltc-option>');
        const selected = [];
        option.addEventListener('ltc-select', event => selected.push(event.detail.item));

        option.click();
        option.disabled = true;
        option.click();

        expect(selected).toEqual([option]);
        expect(option.selected).toBeFalse();
    });

    it('labels itself with its body text, apart from prefix and suffix', () => {
        const option = mount(`<ltc-option value="gold">
            <span data-slot="prefix">*</span> Gold <kbd data-slot="suffix">G</kbd>
        </ltc-option>`);

        expect(option.getTextLabel()).toBe('Gold');
        expect(option.querySelector(':scope > [data-slot="body"]').textContent.trim())
            .toBe('Gold');
    });

    it('draws a check mark only when selected', () => {
        const option = mount('<ltc-option value="gold">Gold</ltc-option>');

        expect(getComputedStyle(option, '::before').content).toBe('none');
        option.selected = true;
        expect(getComputedStyle(option, '::before').maskImage).toContain('svg');
    });
});
