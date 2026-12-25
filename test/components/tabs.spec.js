import '../../src/all.js';

describe('ltc-tabs', () => {
    let container;
    let tabs;

    const TABS = `
        <ltc-tab value="general">General</ltc-tab>
        <ltc-tab value="custom" disabled>Custom</ltc-tab>
        <ltc-tab value="advanced">Advanced</ltc-tab>
        <ltc-tab value="about">About</ltc-tab>`;

    function mount(attributes = '', after = '', before = '') {
        container = document.createElement('div');
        container.innerHTML = `${before}<ltc-tabs ${attributes}>${TABS}</ltc-tabs>${after}`;
        document.body.append(container);
        tabs = container.querySelector('ltc-tabs');
        return tabs;
    }

    function tab(value) {
        return tabs.querySelector(`ltc-tab[value="${value}"]`);
    }

    function press(target, key) {
        target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    }

    function tabIndexes() {
        return [...tabs.children].map(item => item.getAttribute('tabindex'));
    }

    const ROUTER = `
        <ltc-router subscribe="settings">
            <ltc-view value="general">General view</ltc-view>
            <ltc-view value="advanced">Advanced view</ltc-view>
            <ltc-view value="about">About view</ltc-view>
        </ltc-router>`;

    afterEach(() => container?.remove());

    it('is a horizontal tablist of tabs', () => {
        mount();

        expect(tabs.getAttribute('role')).toBe('tablist');
        expect(tabs.getAttribute('aria-orientation')).toBe('horizontal');
        expect(tab('general').getAttribute('role')).toBe('tab');
        expect(tab('custom').getAttribute('aria-disabled')).toBe('true');
    });

    it('is vertical when placed at the start or end', () => {
        mount('placement="start"');
        expect(tabs.getAttribute('aria-orientation')).toBe('vertical');

        tabs.placement = 'top';
        expect(tabs.getAttribute('aria-orientation')).toBe('horizontal');
    });

    it('chooses the first enabled tab by default', () => {
        container = document.createElement('div');
        container.innerHTML = `
            <ltc-tabs>
                <ltc-tab value="off" disabled>Off</ltc-tab>
                <ltc-tab value="on">On</ltc-tab>
            </ltc-tabs>`;
        document.body.append(container);
        tabs = container.firstElementChild;

        expect(tabs.value).toBe('on');
        expect(tab('on').active).toBeTrue();
        expect(tab('on').getAttribute('aria-selected')).toBe('true');
    });

    it('starts from its value attribute or an active tab', () => {
        mount('value="advanced"');
        expect(tab('advanced').active).toBeTrue();
        container.remove();

        container = document.createElement('div');
        container.innerHTML = `<ltc-tabs>${TABS.replace('"about"', '"about" active')}</ltc-tabs>`;
        document.body.append(container);
        tabs = container.firstElementChild;
        expect(tabs.value).toBe('about');
    });

    it('starts from a value property set before connecting', () => {
        container = document.createElement('div');
        tabs = document.createElement('ltc-tabs');
        tabs.value = 'about';
        tabs.innerHTML = TABS;
        container.append(tabs);
        document.body.append(container);

        expect(tab('about').active).toBeTrue();
        expect(tab('general').active).toBeFalse();
    });

    it('keeps only the chosen tab in the tab order', () => {
        mount('value="advanced"');

        expect(tabIndexes()).toEqual(['-1', '-1', '0', '-1']);
    });

    it('chooses a clicked tab and reports the selection', () => {
        mount();
        const changes = [];
        tabs.addEventListener('ltc-selection-change', event => {
            changes.push(event.detail);
        });

        tab('advanced').click();
        tab('custom').click();

        expect(tabs.value).toBe('advanced');
        expect(tab('advanced').getAttribute('aria-selected')).toBe('true');
        expect(tab('general').getAttribute('aria-selected')).toBe('false');
        expect(changes).toEqual([{ selection: ['advanced'], source: 'pointer' }]);
    });

    it('reports value changes made in code with the api source', () => {
        mount();
        const sources = [];
        tabs.addEventListener('ltc-selection-change', event => {
            sources.push(event.detail.source);
        });

        tabs.value = 'about';
        tabs.value = 'about';

        expect(tab('about').active).toBeTrue();
        expect(sources).toEqual(['api']);
    });

    it('reports keyboard choices with the keyboard source', () => {
        mount('activation="manual"');
        const sources = [];
        tabs.addEventListener('ltc-selection-change', event => {
            sources.push(event.detail.source);
        });

        press(tab('advanced'), 'Enter');

        expect(tabs.value).toBe('advanced');
        expect(sources).toEqual(['keyboard']);
    });

    it('does not report the initial value applied while building', () => {
        const change = jasmine.createSpy('change');
        document.addEventListener('ltc-selection-change', change);
        mount();
        document.removeEventListener('ltc-selection-change', change);

        expect(tabs.value).toBe('general');
        expect(change).not.toHaveBeenCalled();
    });

    it('labels subscribed views as the panels of their tabs', () => {
        mount('publish="settings"', ROUTER);
        const view = container.querySelector('ltc-view[value="advanced"]');

        expect(view.getAttribute('role')).toBe('tabpanel');
        expect(tab('advanced').getAttribute('aria-controls')).toBe(view.id);
        expect(view.getAttribute('aria-labelledby')).toBe(tab('advanced').id);
        expect(tab('custom').hasAttribute('aria-controls')).toBeFalse();
    });

    it('builds once and keeps one listener across reconnects', () => {
        mount();
        const change = jasmine.createSpy('change');
        tabs.addEventListener('ltc-selection-change', change);

        tabs.remove();
        container.append(tabs);
        tab('about').click();

        expect(change).toHaveBeenCalledTimes(1);
        expect(tabs.querySelectorAll('ltc-tab').length).toBe(4);
    });
});
