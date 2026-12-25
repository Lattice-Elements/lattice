import '../../src/all.js';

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
    it('draws the accent, filled, and plain variants from the color palette', () => {
        const wrapper = mount(`<div style="--ltc-color-danger-50: rgb(1, 1, 1);
            --ltc-color-danger-600: rgb(6, 6, 6); --ltc-color-danger-800: rgb(8, 8, 8);
            --ltc-color-neutral-0: rgb(9, 9, 9);">
            <ltc-button variant="accent" color="danger">Accent</ltc-button>
            <ltc-button variant="filled" color="danger">Filled</ltc-button>
            <ltc-button variant="plain" color="danger">Plain</ltc-button>
        </div>`).parentElement;
        const [accent, filled, plain] = [...wrapper.querySelectorAll('ltc-button')]
            .map(button => getComputedStyle(controlOf(button)));

        expect([accent.backgroundColor, accent.color]).toEqual(['rgb(6, 6, 6)', 'rgb(9, 9, 9)']);
        expect([filled.backgroundColor, filled.color]).toEqual(['rgb(1, 1, 1)', 'rgb(8, 8, 8)']);
        expect([plain.backgroundColor, plain.color]).toEqual(['rgba(0, 0, 0, 0)', 'rgb(8, 8, 8)']);
    });

    it('uses the neutral palette for the default color', () => {
        const wrapper = mount(`<div style="--ltc-color-neutral-600: rgb(6, 6, 6);">
            <ltc-button variant="accent">Accent</ltc-button>
        </div>`).parentElement;

        expect(getComputedStyle(controlOf(wrapper.querySelector('ltc-button'))).backgroundColor)
            .toBe('rgb(6, 6, 6)');
    });
});
