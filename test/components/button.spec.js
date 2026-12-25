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
});
