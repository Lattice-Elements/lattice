import '../../src/components.js';

describe('ltc-details', () => {
    let hosts;

    beforeEach(() => {
        hosts = [];
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
        hosts = [];
    });

    function mount(tag, html = '', attrs = {}) {
        const el = document.createElement(tag);
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        el.innerHTML = html;
        document.body.append(el);
        hosts.push(el);
        return el;
    }

    function controlOf(el) {
        return el.querySelector(':scope > details');
    }

    it('builds an inner details control appended to the host', () => {
        const el = mount('ltc-details', 'hello');
        const control = controlOf(el);
        expect(control).not.toBeNull();
        expect(control.tagName).toBe('DETAILS');
        expect(el.contains(control)).toBeTrue();
    });

    it('groups summary content into a summary element and body into a body wrapper', () => {
        const el = mount(
            'ltc-details',
            '<span data-slot="summary">Title</span>Body text'
        );
        const control = controlOf(el);
        const summary = control.querySelector(':scope > summary');
        expect(summary).not.toBeNull();
        expect(summary.textContent).toContain('Title');
        expect(el.presenter.body.textContent).toContain('Body text');
        expect(control.contains(el.presenter.body)).toBeTrue();
    });

    it('attaches a chevron icon inside the summary', () => {
        const el = mount('ltc-details', 'hello');
        const summary = controlOf(el).querySelector(':scope > summary');
        const chevron = summary.querySelector('ltc-icon');
        expect(chevron).not.toBeNull();
        expect(chevron.getAttribute('name')).toBe('chevron-right');
    });

    it('defaults open to false with a closed control', () => {
        const el = mount('ltc-details', 'hello');
        expect(el.open).toBeFalse();
        expect(el.presenter.state.open).toBeUndefined();
        expect(controlOf(el).open).toBeFalse();
    });

    it('syncs the open property to the control', () => {
        const el = mount('ltc-details', 'hello');
        el.open = true;
        expect(el.open).toBeTrue();
        expect(controlOf(el).open).toBeTrue();
        expect(el.hasAttribute('open')).toBeTrue();
        el.open = false;
        expect(controlOf(el).open).toBeFalse();
        expect(el.hasAttribute('open')).toBeFalse();
    });

    it('synchronizes native toggle state back to the host property', () => {
        const el = mount('ltc-details', 'hello');
        const control = controlOf(el);

        control.open = true;
        control.dispatchEvent(new Event('toggle'));
        expect(el.open).toBeTrue();
        expect(el.hasAttribute('open')).toBeTrue();
        control.open = false;
        control.dispatchEvent(new Event('toggle'));
        expect(el.open).toBeFalse();
        expect(el.hasAttribute('open')).toBeFalse();
    });

    it('picks up an initial open attribute', () => {
        const el = mount('ltc-details', 'hello', { open: '' });
        expect(el.open).toBeTrue();
        expect(controlOf(el).open).toBeTrue();
    });

    it('reflects disabled state and its accessible value on the host', () => {
        const el = mount('ltc-details', 'hello');
        expect(el.disabled).toBeFalse();

        el.disabled = '';
        expect(el.disabled).toBeTrue();
        expect(el.hasAttribute('disabled')).toBeTrue();
        expect(el.getAttribute('aria-disabled')).toBe('true');
        el.disabled = false;
        expect(el.hasAttribute('disabled')).toBeFalse();
        expect(el.getAttribute('aria-disabled')).toBe('false');
    });

    it('leaves the control without a name when none is given', () => {
        const el = mount('ltc-details', 'hello');
        const control = controlOf(el);
        expect(control.hasAttribute('name')).toBeFalse();
        expect(control.getAttribute('name')).toBeNull();
    });

    it('syncs a property set after connect to the control', () => {
        const el = mount('ltc-details', 'hello');
        el.name = 'group-a';
        expect(el.name).toBe('group-a');
        expect(controlOf(el).getAttribute('name')).toBe('group-a');
    });

    it('syncs an attribute set after connect to the control', () => {
        const el = mount('ltc-details', 'hello');
        el.setAttribute('name', 'group-b');
        expect(el.name).toBe('group-b');
        expect(controlOf(el).getAttribute('name')).toBe('group-b');
    });

    it('picks up an initial name attribute set before connect', () => {
        const el = document.createElement('ltc-details');
        el.setAttribute('name', 'group-c');
        el.innerHTML = 'hello';
        document.body.append(el);
        hosts.push(el);
        expect(el.name).toBe('group-c');
        expect(controlOf(el).getAttribute('name')).toBe('group-c');
    });

    it('replays a pre-upgrade name property set', () => {
        const el = document.createElement('ltc-details');
        // Already-upgraded elements route through the facade; before
        // connect the presenter is still unbuilt, so this covers the
        // pre-build property path (own-property replay is covered by
        // the attributeReflection suite for not-yet-defined tags).
        el.name = 'group-d';
        el.innerHTML = 'hello';
        document.body.append(el);
        hosts.push(el);
        expect(el.name).toBe('group-d');
        expect(controlOf(el).getAttribute('name')).toBe('group-d');
    });

    it('clears the control name when the attribute is removed', () => {
        const el = mount('ltc-details', 'hello', { name: 'group-e' });
        expect(controlOf(el).getAttribute('name')).toBe('group-e');
        el.removeAttribute('name');
        expect(controlOf(el).hasAttribute('name')).toBeFalse();
    });

    it('exposes focus, blur and click methods', () => {
        const el = mount('ltc-details', 'hello');
        expect(typeof el.focus).toBe('function');
        expect(typeof el.blur).toBe('function');
        expect(typeof el.click).toBe('function');
    });
});
