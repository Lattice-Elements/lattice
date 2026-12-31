import LatticeComponent from '../../src/core/LatticeComponent.js';
import InputPresenter from '../../src/components/input/InputPresenter.js';
import '../../src/all.js';

describe('ltc-input password toggle', () => {
    let hosts;

    beforeEach(() => {
        hosts = [];
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
    });

    function mount(markup) {
        const host = document.createElement('div');
        host.innerHTML = markup;
        document.body.append(host);
        hosts.push(host);
        return host.firstElementChild;
    }

    function controlOf(el) {
        return el.querySelector('input');
    }

    function toggleOf(el) {
        return el.querySelector('.ltc-input-password-toggle');
    }

    function visibleIcons(el) {
        return [...toggleOf(el).children]
            .filter(icon => getComputedStyle(icon).display !== 'none')
            .map(icon => icon.dataset.slot);
    }

    it('adds a toggle only to password inputs with password-toggle', () => {
        const el = mount('<ltc-input type="password"></ltc-input>');

        expect(toggleOf(el)).toBeNull();
        el.passwordToggle = true;
        expect(toggleOf(el)).not.toBeNull();
        el.type = 'text';
        expect(toggleOf(el)).toBeNull();
        el.type = 'password';
        expect(toggleOf(el)).not.toBeNull();
        el.removeAttribute('password-toggle');
        expect(toggleOf(el)).toBeNull();
    });

    it('shows and hides the password while the input keeps its password type', () => {
        const el = mount('<ltc-input type="password" password-toggle value="hunter2"></ltc-input>');
        const toggle = toggleOf(el);

        expect(toggle.type).toBe('button');
        expect(toggle.tabIndex).toBe(0);
        expect(toggle.getAttribute('aria-label')).toBe('Show password');
        expect(toggle.getAttribute('aria-pressed')).toBe('false');
        toggle.click();
        expect(el.passwordVisible).toBeTrue();
        expect(el.hasAttribute('password-visible')).toBeTrue();
        expect(controlOf(el).type).toBe('text');
        expect(el.type).toBe('password');
        expect(el.value).toBe('hunter2');
        expect(toggle.getAttribute('aria-pressed')).toBe('true');
        toggle.click();
        expect(el.passwordVisible).toBeFalse();
        expect(controlOf(el).type).toBe('password');
        expect(toggle.getAttribute('aria-pressed')).toBe('false');
    });

    it('shows the password when password-visible is present at upgrade', () => {
        const el = mount('<ltc-input type="password" password-visible></ltc-input>');

        expect(controlOf(el).type).toBe('text');
        expect(el.type).toBe('password');
        el.passwordVisible = false;
        expect(controlOf(el).type).toBe('password');
    });

    it('shows the password when passwordVisible is assigned before upgrade', () => {
        const tag = 'ltc-test-input-password-replay';
        const el = document.createElement(tag);
        el.setAttribute('type', 'password');
        el.passwordVisible = true;
        customElements.define(tag, class extends LatticeComponent.present(InputPresenter) {});
        const host = document.createElement('div');
        host.append(el);
        document.body.append(host);
        hosts.push(host);

        expect(el.passwordVisible).toBeTrue();
        expect(controlOf(el).type).toBe('text');
    });

    it('follows type changes while the password is visible', () => {
        const el = mount('<ltc-input type="password" password-visible></ltc-input>');

        el.type = 'password';
        expect(controlOf(el).type).toBe('text');
        el.type = 'email';
        expect(controlOf(el).type).toBe('email');
        expect(el.type).toBe('email');
        el.type = 'password';
        expect(controlOf(el).type).toBe('text');
        el.setAttribute('type', 'search');
        expect(el.type).toBe('search');
        el.setAttribute('type', 'password');
        expect(controlOf(el).type).toBe('text');
        expect(el.type).toBe('password');
    });

    it('removes the toggle while disabled', () => {
        const el = mount('<ltc-input type="password" password-toggle disabled></ltc-input>');

        expect(toggleOf(el)).toBeNull();
        el.disabled = false;
        expect(toggleOf(el)).not.toBeNull();
    });

    it('hides the password when its form submits', () => {
        const form = mount(`<form><ltc-input type="password" name="secret" password-toggle
            value="hunter2"></ltc-input></form>`);
        const el = form.querySelector('ltc-input');
        let submitted;
        form.addEventListener('submit', event => {
            event.preventDefault();
            submitted = new FormData(form);
        });

        toggleOf(el).click();
        form.requestSubmit();
        expect(el.passwordVisible).toBeFalse();
        expect(controlOf(el).type).toBe('password');
        expect(submitted.get('secret')).toBe('hunter2');
    });

    it('stops listening to the form while disconnected', () => {
        const form = mount('<form><ltc-input type="password" password-visible></ltc-input></form>');
        const el = form.querySelector('ltc-input');
        form.addEventListener('submit', event => event.preventDefault());
        const outside = document.createElement('div');
        document.body.append(outside);
        hosts.push(outside);

        outside.append(el);
        form.requestSubmit();
        expect(el.passwordVisible).toBeTrue();
        form.append(el);
        form.requestSubmit();
        expect(el.passwordVisible).toBeFalse();
    });

    it('shows the icon for the current state, with slotted replacements', () => {
        const el = mount(`<ltc-input type="password" password-toggle>
            <ltc-icon data-slot="show-password-icon" library="core" name="x"></ltc-icon>
        </ltc-input>`);

        expect(visibleIcons(el)).toEqual(['hide-password-icon']);
        expect(toggleOf(el).querySelector('ltc-icon').dataset.slot).toBe('show-password-icon');
        el.passwordVisible = true;
        expect(visibleIcons(el)).toEqual(['show-password-icon']);
        expect(el.querySelectorAll('[data-slot="show-password-icon"]').length).toBe(1);
    });

    it('places the toggle after the clear button', () => {
        const el = mount('<ltc-input type="password" password-toggle value="a"></ltc-input>');

        el.clearable = true;
        const box = el.querySelector('.ltc-input-box');
        const order = [...box.children].map(child => child.localName + '.' + child.className);
        expect(order).toEqual([
            'input.', 'button.ltc-input-clear', 'button.ltc-input-password-toggle',
        ]);
    });

    it('shows the password of an authored input without changing its written type', () => {
        const el = mount(`<ltc-input password-toggle password-visible>
            <input type="password" autocomplete="current-password">
        </ltc-input>`);
        const control = controlOf(el);

        expect(el.control).toBe(control);
        expect(control.type).toBe('text');
        el.passwordVisible = false;
        expect(control.getAttribute('type')).toBe('password');
        expect(control.getAttribute('autocomplete')).toBe('current-password');
    });

    it('builds the toggle once across reconnects', () => {
        const el = mount('<ltc-input type="password" password-toggle></ltc-input>');
        const host = el.parentElement;

        el.remove();
        host.append(el);
        expect(el.querySelectorAll('.ltc-input-password-toggle').length).toBe(1);
    });
});
