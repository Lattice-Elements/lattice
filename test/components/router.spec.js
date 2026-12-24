import '../../src/all.js';

describe('ltc-router', () => {
    let router;

    function mount(markup, attributes = '') {
        const container = document.createElement('div');
        container.innerHTML = `<ltc-router ${attributes}>${markup}</ltc-router>`;
        router = container.firstElementChild;
        document.body.append(router);
        return router;
    }

    function activeValues() {
        return [...router.querySelectorAll(':scope > ltc-view[active]')]
            .map(view => view.value);
    }

    const views = `
        <ltc-view value="first">First</ltc-view>
        <ltc-view value="second">Second</ltc-view>
        <ltc-view value="third">Third</ltc-view>`;

    afterEach(() => router?.remove());

    it('shows the first view when no value is given', () => {
        mount(views);

        expect(router.value).toBe('first');
        expect(activeValues()).toEqual(['first']);
    });

    it('shows the view matching its value attribute', () => {
        mount(views, 'value="second"');

        expect(activeValues()).toEqual(['second']);
    });

    it('keeps a view that is already active', () => {
        mount(views.replace('value="third"', 'value="third" active'));

        expect(router.value).toBe('third');
        expect(activeValues()).toEqual(['third']);
    });

    it('does not mark the initial view as entering', () => {
        mount(views);

        expect(router.querySelector('[data-router-state]')).toBeNull();
    });

    it('switches views and records the transition states', () => {
        mount(views);

        router.value = 'third';

        expect(activeValues()).toEqual(['third']);
        expect(router.querySelector('[value="first"]').dataset.routerState)
            .toBe('leaving');
        expect(router.querySelector('[value="third"]').dataset.routerState)
            .toBe('entering');
        expect(router.dataset.direction).toBe('forward');

        router.value = 'second';

        expect(router.dataset.direction).toBe('backward');
    });

    it('builds once across reconnects', () => {
        mount(views);
        router.value = 'second';

        router.remove();
        document.body.append(router);

        expect(activeValues()).toEqual(['second']);
    });

    it('shows a view appended before the first connection', () => {
        router = document.createElement('ltc-router');
        const view = document.createElement('ltc-view');
        view.value = 'only';
        router.append(view);
        document.body.append(router);

        expect(router.value).toBe('only');
        expect(view.active).toBeTrue();
    });
});
