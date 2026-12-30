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
        return [...tabs.querySelectorAll('ltc-tab')].map(item => item.getAttribute('tabindex'));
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

describe('ltc-tabs closing and scroll controls', () => {
    let container;
    let tabs;

    function mount(attributes = '') {
        container = document.createElement('div');
        container.innerHTML = `
            <ltc-tabs publish="files" ${attributes}>
                <ltc-tab value="a" closable>A</ltc-tab>
                <ltc-tab value="b" closable>B</ltc-tab>
                <ltc-tab value="c" disabled closable>C</ltc-tab>
                <ltc-tab value="d" closable>D</ltc-tab>
            </ltc-tabs>
            <ltc-router subscribe="files">
                <ltc-view value="a">A view</ltc-view>
                <ltc-view value="b">B view</ltc-view>
                <ltc-view value="c">C view</ltc-view>
                <ltc-view value="d">D view</ltc-view>
            </ltc-router>`;
        document.body.append(container);
        tabs = container.querySelector('ltc-tabs');
        return tabs;
    }

    function tab(value) {
        return tabs.querySelector(`ltc-tab[value="${value}"]`);
    }

    function closeButton(value) {
        return tab(value).querySelector(':scope > [data-slot="close"]');
    }

    function values(selector) {
        return [...container.querySelectorAll(selector)].map(node => node.getAttribute('value'));
    }

    function record(type) {
        const details = [];
        container.addEventListener(type, event => details.push(event.detail));
        return details;
    }

    afterEach(() => container?.remove());

    it('gives closable tabs a non-interactive close affordance outside the tab order', () => {
        mount();
        const button = closeButton('a');

        expect(button.localName).toBe('span');
        expect(button.getAttribute('aria-hidden')).toBe('true');

        tab('a').closable = false;
        expect(closeButton('a')).toBeNull();
        tab('a').closable = true;
        expect(closeButton('a')).toBe(button);
    });

    it('closes a tab from its close button and moves to the next enabled tab', () => {
        mount('value="b"');
        const closes = record('ltc-close');
        const changes = record('ltc-selection-change');

        closeButton('b').click();

        expect(values('ltc-tab')).toEqual(['a', 'c', 'd']);
        expect(tabs.value).toBe('d');
        expect(closes).toEqual([{ source: 'pointer' }]);
        expect(changes).toEqual([{ selection: ['d'], source: 'pointer' }]);
        expect(values('ltc-view')).toEqual(['a', 'c', 'd']);
        expect(container.querySelector('ltc-view[active]').getAttribute('value')).toBe('d');
    });

    it('keeps a tab whose ltc-close is canceled', () => {
        mount('value="a"');
        container.addEventListener('ltc-close', event => event.preventDefault());

        closeButton('a').click();

        expect(values('ltc-tab')).toEqual(['a', 'b', 'c', 'd']);
        expect(values('ltc-view')).toEqual(['a', 'b', 'c', 'd']);
        expect(tabs.value).toBe('a');
    });

    it('closes the focused tab with Delete and focuses the one that replaces it', () => {
        mount('value="d"');
        const closes = record('ltc-close');
        tab('d').focus();

        tab('d').dispatchEvent(new KeyboardEvent('keydown', {
            key: 'Delete', bubbles: true, cancelable: true,
        }));

        expect(closes).toEqual([{ source: 'keyboard' }]);
        expect(tabs.value).toBe('b');
        expect(document.activeElement).toBe(tab('b'));
        expect(tab('b').getAttribute('tabindex')).toBe('0');
    });

    it('closes an inactive tab without changing the value or ignores a disabled one', () => {
        mount('value="a"');
        const changes = record('ltc-selection-change');

        closeButton('d').click();
        closeButton('c').click();

        expect(values('ltc-tab')).toEqual(['a', 'b', 'c']);
        expect(tabs.value).toBe('a');
        expect(changes).toEqual([]);
    });

    it('adds hidden scroll arrows on first hover unless no-scroll-controls is set', () => {
        mount();
        const buttons = () => [...tabs.querySelectorAll(':scope > [data-slot^="scroll-"]')];

        expect(buttons()).toEqual([]);
        tabs.dispatchEvent(new PointerEvent('pointerenter'));
        expect(buttons().map(button => button.dataset.slot)).toEqual(['scroll-start', 'scroll-end']);
        expect(buttons().every(button => button.ariaHidden === 'true')).toBeTrue();

        tabs.noScrollControls = true;
        expect(tabs.getAttribute('no-scroll-controls')).toBe('');
        expect(buttons()).toEqual([]);
        tabs.removeAttribute('no-scroll-controls');
        expect(buttons().length).toBe(2);
    });

    it('adds the scroll arrows when focus first enters the tabs', () => {
        mount();
        tabs.querySelector('.ltc-tab').focus();

        expect(tabs.querySelectorAll(':scope > [data-slot^="scroll-"]').length).toBe(2);
    });

    it('scrolls the tab bar while an arrow is hovered', async () => {
        mount('style="width: 60px"');
        tabs.dispatchEvent(new PointerEvent('pointerenter'));
        const [start, end] = tabs.querySelectorAll(':scope > [data-slot^="scroll-"]');
        const hover = button => button.dispatchEvent(new PointerEvent('pointerenter'));
        const leave = button => button.dispatchEvent(new PointerEvent('pointerleave'));
        const scrolledTo = async reached => {
            while (!reached()) await new Promise(requestAnimationFrame);
        };
        const limit = tabs.scrollWidth - tabs.clientWidth;

        hover(end);
        await scrolledTo(() => tabs.scrollLeft > 0);
        leave(end);
        const stopped = tabs.scrollLeft;
        await new Promise(requestAnimationFrame);
        expect(tabs.scrollLeft).toBe(stopped);

        hover(end);
        await scrolledTo(() => limit - tabs.scrollLeft <= 1);
        hover(start);
        await scrolledTo(() => tabs.scrollLeft === 0);
        expect(tabs.scrollLeft).toBe(0);
    });

    it('hides the native scrollbar of an overflowing tab bar', () => {
        mount('style="width: 60px"');
        expect(tabs.scrollWidth).toBeGreaterThan(tabs.clientWidth);
        expect(tabs.offsetHeight).toBe(tabs.clientHeight);
    });
});
