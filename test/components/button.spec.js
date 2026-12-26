import '../../src/all.js';
import geometryStyles from '../../src/theme/geometry.css';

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

    it('forwards autofocus to the native button', () => {
        const button = mount('<ltc-button autofocus>Save</ltc-button>');
        expect(button.autofocus).toBeTrue();
        expect(controlOf(button).autofocus).toBeTrue();

        button.autofocus = false;
        expect(controlOf(button).autofocus).toBeFalse();
    });
});
