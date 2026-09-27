import '../../src/components.js';

describe('declarative component properties', () => {
    let hosts;

    beforeEach(() => {
        hosts = [];
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
    });

    function mount(tag, attrs = {}) {
        const el = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs))
            el.setAttribute(key, value);
        document.body.append(el);
        hosts.push(el);
        return el;
    }

    it('reflects button color while preserving its default', () => {
        const el = mount('ltc-button');

        expect(el.color).toBe('default');
        expect(el.hasAttribute('color')).toBeFalse();
        el.color = 'primary';
        expect(el.getAttribute('color')).toBe('primary');
    });

    it('keeps behavioral button properties root-backed', () => {
        const el = mount('ltc-button');
        const control = el.querySelector('button');

        el.loading = true;
        expect(el.hasAttribute('loading')).toBeTrue();
        expect(el.getAttribute('aria-busy')).toBe('true');
        expect(control.disabled).toBeTrue();
        expect(control.querySelector('.ltc-loading-spinner')).not.toBeNull();
        el.caret = true;
        expect(el.hasAttribute('caret')).toBeTrue();
        expect(control.querySelector('.ltc-caret')).not.toBeNull();

        el.loading = false;
        el.caret = false;
        expect(el.hasAttribute('loading')).toBeFalse();
        expect(el.hasAttribute('aria-busy')).toBeFalse();
        expect(control.disabled).toBeFalse();
        expect(control.querySelector('.ltc-loading-spinner')).toBeNull();
        expect(control.querySelector('.ltc-caret')).toBeNull();
        expect(el.presenter.state.loading).toBeUndefined();
        expect(el.presenter.state.caretOn).toBeUndefined();
    });

    it('restores the button type default when its attribute is removed', () => {
        const el = mount('ltc-button', { type: 'submit' });
        const control = el.querySelector('button');

        expect(el.type).toBe('submit');
        el.removeAttribute('type');
        expect(el.type).toBe('button');
        expect(control.type).toBe('button');
    });

    it('uses the label attribute to update button-group accessibility', () => {
        const el = mount('ltc-button-group', { label: 'Actions' });

        expect(el.label).toBe('Actions');
        expect(el.getAttribute('aria-label')).toBe('Actions');
        el.label = 'Editing actions';
        expect(el.getAttribute('aria-label')).toBe('Editing actions');
    });

    it('reflects divider orientation and updates its accessible value', () => {
        const el = mount('ltc-divider');

        expect(el.vertical).toBeFalse();
        el.vertical = '';
        expect(el.vertical).toBeTrue();
        expect(el.hasAttribute('vertical')).toBeTrue();
        expect(el.getAttribute('aria-orientation')).toBe('vertical');
        el.vertical = false;
        expect(el.hasAttribute('vertical')).toBeFalse();
        expect(el.getAttribute('aria-orientation')).toBe('horizontal');
    });

    it('stores menu-item type and value without requiring a control', () => {
        const el = mount('ltc-menu-item');

        expect(() => { el.value = 'save'; }).not.toThrow();
        el.type = 'checkbox';
        expect(el.value).toBe('save');
        expect(el.type).toBe('checkbox');
        expect(el.getAttribute('type')).toBe('checkbox');
        expect(el.getAttribute('role')).toBe('menuitemcheckbox');
        expect(el.getAttribute('aria-checked')).toBe('false');
        el.checked = true;
        expect(el.getAttribute('aria-checked')).toBe('true');
    });
});
