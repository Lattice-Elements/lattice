import LatticeComponent from '../../src/core/LatticeComponent.js';
import CheckboxPresenter from '../../src/components/checkbox/CheckboxPresenter.js';

const tag = 'ltc-test-checkbox';
if (!customElements.get(tag)) {
    class TestCheckbox extends LatticeComponent.present(CheckboxPresenter) {}
    customElements.define(tag, TestCheckbox);
}

describe('CheckboxPresenter', () => {
    let hosts;

    beforeEach(() => {
        hosts = [];
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
    });

    function mount(attrs = {}) {
        const el = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs))
            el.setAttribute(key, value);
        el.textContent = 'Accept';
        document.body.append(el);
        hosts.push(el);
        return el;
    }

    function controlOf(el) {
        return el.querySelector('input[type="checkbox"]');
    }

    it('defaults native boolean properties to false', () => {
        const el = mount();
        const control = controlOf(el);

        expect(el.checked).toBeFalse();
        expect(el.indeterminate).toBeFalse();
        expect(el.required).toBeFalse();
        expect(control.checked).toBeFalse();
        expect(control.indeterminate).toBeFalse();
        expect(control.required).toBeFalse();
        expect(el.presenter.state).toEqual({ built: true });
    });

    it('synchronizes checked state in both directions', () => {
        const el = mount();
        const control = controlOf(el);

        el.checked = true;
        expect(control.checked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();
        expect(el.presenter.checkIcon.isConnected).toBeTrue();

        control.checked = false;
        control.dispatchEvent(new Event('change', { bubbles: true }));
        expect(el.checked).toBeFalse();
        expect(el.hasAttribute('checked')).toBeFalse();
        expect(el.presenter.checkIcon.isConnected).toBeFalse();
    });

    it('normalizes initial checked, indeterminate and required attributes', () => {
        const el = mount({ checked: '', indeterminate: '', required: '' });
        const control = controlOf(el);

        expect(el.checked).toBeTrue();
        expect(el.indeterminate).toBeTrue();
        expect(control.checked).toBeTrue();
        expect(control.defaultChecked).toBeFalse();
        expect(control.indeterminate).toBeTrue();
        expect(control.required).toBeTrue();
        expect(el.presenter.checkIcon.getAttribute('name')).toBe('indeterminate');

        el.removeAttribute('required');
        expect(control.required).toBeFalse();
    });

    it('reflects the form-reset default through default-checked', () => {
        const el = mount();
        const control = controlOf(el);

        el.defaultChecked = true;
        expect(control.defaultChecked).toBeTrue();
        expect(el.hasAttribute('default-checked')).toBeTrue();
        expect(el.checked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();

        el.defaultChecked = false;
        expect(control.defaultChecked).toBeFalse();
        expect(el.hasAttribute('default-checked')).toBeFalse();
        expect(el.checked).toBeFalse();
        expect(el.hasAttribute('checked')).toBeFalse();
    });

    it('clears indeterminate state after native activation', () => {
        const el = mount({ indeterminate: '' });
        const control = controlOf(el);

        control.click();

        expect(control.indeterminate).toBeFalse();
        expect(el.indeterminate).toBeFalse();
        expect(el.presenter.checkIcon.getAttribute('name')).toBe('check');
    });

    it('updates derived presentation after a form reset', async () => {
        const form = document.createElement('form');
        const el = document.createElement(tag);
        el.textContent = 'Accept';
        form.append(el);
        document.body.append(form);
        hosts.push(form);
        const control = controlOf(el);
        el.checked = true;
        expect(el.hasAttribute('checked')).toBeTrue();

        form.reset();
        await Promise.resolve();

        expect(el.checked).toBeFalse();
        expect(el.hasAttribute('checked')).toBeFalse();
        expect(el.presenter.checkIcon.isConnected).toBeFalse();
    });

    it('restores a declarative default-checked value on form reset', async () => {
        const form = document.createElement('form');
        const el = document.createElement(tag);
        el.setAttribute('default-checked', '');
        el.textContent = 'Accept';
        form.append(el);
        document.body.append(form);
        hosts.push(form);
        const control = controlOf(el);

        expect(control.defaultChecked).toBeTrue();
        expect(el.defaultChecked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();
        control.click();
        expect(el.checked).toBeFalse();
        expect(el.hasAttribute('checked')).toBeFalse();
        expect(el.hasAttribute('default-checked')).toBeTrue();

        form.reset();
        await Promise.resolve();

        expect(el.checked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();
        expect(el.presenter.checkIcon.isConnected).toBeTrue();
    });

    it('rebinds reset handling after moving into a form', async () => {
        const el = mount();
        const control = controlOf(el);
        const form = document.createElement('form');
        hosts.push(form);
        document.body.append(form);
        form.append(el);
        control.defaultChecked = true;
        el.checked = false;

        form.reset();
        await Promise.resolve();

        expect(el.checked).toBeTrue();
        expect(el.hasAttribute('checked')).toBeTrue();
        expect(el.presenter.checkIcon.isConnected).toBeTrue();
    });
});
