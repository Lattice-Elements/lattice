import '../../src/all.js';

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
    function summaryOf(el) {
        return controlOf(el).querySelector(':scope > summary');
    }

    function nextEvent(el, type) {
        return new Promise(resolve => {
            el.addEventListener(type, resolve, { once: true });
        });
    }

    it('shows summary attribute text when no summary slot is given', () => {
        const el = mount('ltc-details', 'Body', { summary: 'Toggle me' });

        expect(summaryOf(el).textContent).toBe('Toggle me');
        el.summary = 'Renamed';
        expect(el.getAttribute('summary')).toBe('Renamed');
        expect(summaryOf(el).textContent).toBe('Renamed');
        expect(summaryOf(el).querySelector('.ltc-icon')).not.toBeNull();
    });

    it('prefers a summary slot over the summary attribute', () => {
        const markup = '<strong data-slot="summary">Slotted</strong>Body';
        const el = mount('ltc-details', markup, { summary: 'Attribute' });

        expect(summaryOf(el).textContent).toBe('Slotted');
    });

    it('opens and closes through show and hide, announcing each change', async () => {
        const el = mount('ltc-details', 'Body', { summary: 'Toggle' });
        const events = [];
        for (const type of ['ltc-show', 'ltc-after-show', 'ltc-hide', 'ltc-after-hide'])
            el.addEventListener(type, () => events.push(type));

        const shown = nextEvent(el, 'ltc-after-show');
        el.show();
        expect(el.open).toBeTrue();
        await shown;
        const hidden = nextEvent(el, 'ltc-after-hide');
        el.hide();
        expect(el.open).toBeFalse();
        await hidden;
        expect(events).toEqual(['ltc-show', 'ltc-after-show', 'ltc-hide', 'ltc-after-hide']);
    });

    it('announces changes made by clicking the summary', () => {
        const el = mount('ltc-details', 'Body', { summary: 'Toggle' });
        const shown = jasmine.createSpy('ltc-show');
        el.addEventListener('ltc-show', shown);

        summaryOf(el).click();
        expect(el.open).toBeTrue();
        expect(shown).toHaveBeenCalledTimes(1);
    });

    it('does not announce an initial open state', () => {
        const el = document.createElement('ltc-details');
        el.setAttribute('open', '');
        const shown = jasmine.createSpy('ltc-show');
        el.addEventListener('ltc-show', shown);
        document.body.append(el);
        hosts.push(el);

        expect(el.open).toBeTrue();
        expect(shown).not.toHaveBeenCalled();
    });

    describe('icon slots', () => {
        function summaryOf(el) {
            return controlOf(el).querySelector(':scope > summary');
        }

        function shown(node) {
            return getComputedStyle(node).display !== 'none';
        }

        it('swaps slotted expand and collapse icons for the chevron', () => {
            const el = mount('ltc-details', `<span data-slot="summary">Title</span>
                <ltc-icon data-slot="expand-icon" library="core" name="check"></ltc-icon>
                <ltc-icon data-slot="collapse-icon" library="core" name="close"></ltc-icon>
                Body`);
            const expand = el.querySelector('[data-slot="expand-icon"]');
            const collapse = el.querySelector('[data-slot="collapse-icon"]');

            expect(expand.parentNode).toBe(summaryOf(el));
            expect(collapse.parentNode).toBe(summaryOf(el));
            expect(el.querySelector('.ltc-chevron')).toBeNull();
            expect(el.querySelector('[data-slot="body"]').textContent.trim()).toBe('Body');
            expect(shown(expand)).toBeTrue();
            expect(shown(collapse)).toBeFalse();
            el.open = true;
            expect(shown(expand)).toBeFalse();
            expect(shown(collapse)).toBeTrue();
            expect(getComputedStyle(collapse).rotate).toBe('none');
        });

        it('keeps the chevron for the state without a slotted icon', () => {
            const el = mount('ltc-details', `<span data-slot="summary">Title</span>
                <ltc-icon data-slot="expand-icon" library="core" name="check"></ltc-icon>`);
            const chevron = summaryOf(el).querySelector('.ltc-chevron');

            expect(chevron.dataset.slot).toBe('collapse-icon');
            expect(shown(chevron)).toBeFalse();
            el.open = true;
            expect(shown(chevron)).toBeTrue();
            expect(shown(el.querySelector('ltc-icon[name="check"]'))).toBeFalse();
        });

        it('keeps one chevron without slotted icons and across reconnects', () => {
            const el = mount('ltc-details', `<span data-slot="summary">Title</span>
                <ltc-icon data-slot="collapse-icon" library="core" name="close"></ltc-icon>`);
            el.remove();
            document.body.append(el);

            expect(summaryOf(el).querySelectorAll('.ltc-chevron').length).toBe(1);
            expect(summaryOf(el).querySelectorAll('[name="close"]').length).toBe(1);
            const plain = mount('ltc-details', 'Body');
            expect(summaryOf(plain).querySelector('.ltc-chevron').hasAttribute('data-slot'))
                .toBeFalse();
        });
    });
});
