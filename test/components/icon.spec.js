import '../../src/all.js';
import IconLibrary from '../../src/core/IconLibrary.js';
import { registerIconLibrary } from '../../src/core/iconLibraryRegistry.js';

describe('ltc-icon', () => {
    let hosts;

    beforeEach(() => {
        hosts = [];
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
        hosts = [];
    });

    function flush() {
        return new Promise(resolve => { setTimeout(resolve, 0); });
    }

    function mount(tag, attrs = {}) {
        const el = document.createElement(tag);
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        document.body.append(el);
        hosts.push(el);
        return el;
    }

    it('reads library and name from root attributes', async () => {
        const el = mount('ltc-icon', { library: 'core', name: 'check' });
        await flush();
        expect(el.library).toBe('core');
        expect(el.name).toBe('check');
        expect(el.presenter.state.library).toBeUndefined();
        expect(el.presenter.state.name).toBeUndefined();
    });

    it('renders the resolved SVG into the host', async () => {
        const el = mount('ltc-icon', { library: 'core', name: 'check' });
        await flush();
        expect(el.innerHTML).toContain('<svg');
    });

    it('keeps the spinner a centered 1em square inside a larger box', async () => {
        const el = mount('ltc-icon', { library: 'core', name: 'spinner' });
        el.style.cssText = 'font-size: 20px; width: 14px; height: 40px; padding: 0 3px;';
        await flush();
        const box = el.getBoundingClientRect();
        const spinner = el.querySelector('svg').getBoundingClientRect();
        expect(spinner.width).toBe(20);
        expect(spinner.height).toBe(20);
        expect(spinner.left + spinner.width / 2).toBeCloseTo(box.left + box.width / 2, 1);
        expect(spinner.top + spinner.height / 2).toBeCloseTo(box.top + box.height / 2, 1);
    });

    it('gives each icon its own copy of a shared SVG', async () => {
        const first = mount('ltc-icon', { library: 'core', name: 'check' });
        const second = mount('ltc-icon', { library: 'core', name: 'check' });
        await flush();
        const [firstSvg, secondSvg] = [first, second].map(el => el.querySelector('svg'));
        expect(firstSvg).not.toBeNull();
        expect(firstSvg).not.toBe(secondSvg);
        expect(firstSvg.outerHTML).toBe(secondSvg.outerHTML);
        expect(firstSvg.namespaceURI).toBe('http://www.w3.org/2000/svg');
    });

    it('defaults to the default library placeholder when no library is given', async () => {
        const el = document.createElement('ltc-icon');
        const failed = new Promise(resolve => { el.addEventListener('ltc-error', resolve, { once: true }); });
        el.setAttribute('name', 'check');
        document.body.append(el);
        hosts.push(el);
        await failed;
        expect(el.library).toBe('default');
        expect(el.innerHTML).not.toContain('<svg');
    });

    it('replays pre-upgrade property sets through the setter', async () => {
        const el = document.createElement('ltc-icon');
        el.library = 'core';
        el.name = 'check';
        document.body.append(el);
        hosts.push(el);
        await flush();
        expect(el.library).toBe('core');
        expect(el.name).toBe('check');
        expect(el.innerHTML).toContain('<svg');
    });

    it('picks up attributes set before connect', async () => {
        const el = document.createElement('ltc-icon');
        el.setAttribute('library', 'core');
        el.setAttribute('name', 'circle');
        document.body.append(el);
        hosts.push(el);
        await flush();
        expect(el.library).toBe('core');
        expect(el.innerHTML).toContain('<svg');
    });

    it('reloads when the name changes after connect', async () => {
        const el = mount('ltc-icon', { library: 'core', name: 'check' });
        await flush();
        const first = el.innerHTML;
        el.setAttribute('name', 'circle');
        await flush();
        expect(el.name).toBe('circle');
        expect(el.innerHTML).toContain('<svg');
        expect(el.innerHTML).not.toBe(first);
    });

    it('reloads when the library changes to a custom library', async () => {
        class StarLibrary extends IconLibrary {
            resolveIconSVG() { return '<svg data-test="star"></svg>'; }
        }
        registerIconLibrary('test-star', StarLibrary);
        const el = mount('ltc-icon', { library: 'core', name: 'check' });
        await flush();
        expect(el.querySelector('svg path')).not.toBeNull();
        expect(el.innerHTML).not.toContain('data-test="star"');
        el.setAttribute('library', 'test-star');
        await flush();
        expect(el.library).toBe('test-star');
        expect(el.innerHTML).toContain('data-test="star"');
    });

    it('emits ltc-load on success', async () => {
        const el = document.createElement('ltc-icon');
        const loaded = new Promise(resolve => { el.addEventListener('ltc-load', resolve, { once: true }); });
        el.setAttribute('library', 'core');
        el.setAttribute('name', 'check');
        document.body.append(el);
        hosts.push(el);
        await loaded;
        expect(el.innerHTML).toContain('<svg');
    });

    it('emits ltc-error for an unknown library without rendering undefined', async () => {
        const el = document.createElement('ltc-icon');
        const failed = new Promise(resolve => { el.addEventListener('ltc-error', resolve, { once: true }); });
        el.setAttribute('library', 'no-such-lib');
        el.setAttribute('name', 'check');
        document.body.append(el);
        hosts.push(el);
        await failed;
        expect(el.innerHTML).not.toContain('undefined');
    });

    describe('library registered after the icon renders', () => {
        class LateLibrary extends IconLibrary {
            resolveIconSVG(name) { return `<svg data-late="${name}"></svg>`; }
        }

        function mountWaiting(library) {
            const el = document.createElement('ltc-icon');
            const events = [];
            el.addEventListener('ltc-error', () => events.push('error'));
            el.addEventListener('ltc-load', () => events.push('load'));
            el.setAttribute('library', library);
            el.setAttribute('name', 'star');
            document.body.append(el);
            hosts.push(el);
            return { el, events };
        }

        it('reports the missing library, then loads once it is registered', async () => {
            const { el, events } = mountWaiting('late-basic');
            await flush();
            expect(events).toEqual(['error']);
            expect(el.querySelector('svg')).toBeNull();
            registerIconLibrary('late-basic', LateLibrary);
            await flush();
            expect(events).toEqual(['error', 'load']);
            expect(el.querySelector('svg').dataset.late).toBe('star');
        });

        it('loads every icon waiting on the library', async () => {
            const first = mountWaiting('late-many');
            const second = mountWaiting('late-many');
            await flush();
            registerIconLibrary('late-many', LateLibrary);
            await flush();
            expect(first.el.querySelector('svg')).not.toBeNull();
            expect(second.el.querySelector('svg')).not.toBeNull();
        });

        it('uses the name current when the library arrives', async () => {
            const { el } = mountWaiting('late-renamed');
            await flush();
            el.name = 'moon';
            await flush();
            registerIconLibrary('late-renamed', LateLibrary);
            await flush();
            expect(el.querySelector('svg').dataset.late).toBe('moon');
        });

        it('leaves icons waiting on another library alone', async () => {
            const { el, events } = mountWaiting('late-other');
            await flush();
            registerIconLibrary('late-unrelated', LateLibrary);
            await flush();
            expect(events).toEqual(['error']);
            expect(el.querySelector('svg')).toBeNull();
        });

        it('stops waiting once loaded, so replacing the library does not reload', async () => {
            const { events } = mountWaiting('late-once');
            await flush();
            registerIconLibrary('late-once', LateLibrary);
            await flush();
            registerIconLibrary('late-once', LateLibrary, true);
            await flush();
            expect(events).toEqual(['error', 'load']);
        });
    });

    it('emits ltc-error for an unknown icon without rendering undefined', async () => {
        const el = document.createElement('ltc-icon');
        const failed = new Promise(resolve => { el.addEventListener('ltc-error', resolve, { once: true }); });
        el.setAttribute('library', 'core');
        el.setAttribute('name', 'no-such-icon');
        document.body.append(el);
        hosts.push(el);
        await failed;
        expect(el.innerHTML).not.toContain('undefined');
    });

    it('renders nothing when no name is given', async () => {
        const el = mount('ltc-icon', { library: 'core' });
        await flush();
        expect(el.innerHTML).toBe('');
    });

    describe('src', () => {
        const urls = [];

        function serve(content, type = 'image/svg+xml') {
            const url = URL.createObjectURL(new Blob([content], { type }));
            urls.push(url);
            return url;
        }

        function svg(id) {
            return `<svg xmlns="http://www.w3.org/2000/svg" data-test="${id}"></svg>`;
        }

        function next(element, type) {
            return new Promise(resolve => {
                element.addEventListener(type, resolve, { once: true });
            });
        }

        function rendered(element) {
            return element.querySelector('svg')?.dataset.test ?? null;
        }

        afterEach(() => {
            for (const url of urls.splice(0)) URL.revokeObjectURL(url);
        });

        it('renders the SVG at a URL and reflects it', async () => {
            const url = serve(svg('one'));
            const el = mount('ltc-icon', { src: url });
            await next(el, 'ltc-load');

            expect(el.src).toBe(url);
            expect(rendered(el)).toBe('one');
        });

        it('takes a src property set before connecting', async () => {
            const el = document.createElement('ltc-icon');
            el.src = serve(svg('one'));
            document.body.append(el);
            hosts.push(el);
            await next(el, 'ltc-load');

            expect(el.getAttribute('src')).toBe(el.src);
            expect(rendered(el)).toBe('one');
        });

        it('requests a shared URL once', async () => {
            const url = serve(svg('shared'));
            const request = spyOn(window, 'fetch').and.callThrough();
            const icons = [mount('ltc-icon', { src: url }), mount('ltc-icon', { src: url })];
            await Promise.all(icons.map(icon => next(icon, 'ltc-load')));

            expect(request).toHaveBeenCalledTimes(1);
            expect(icons.map(rendered)).toEqual(['shared', 'shared']);
        });

        it('prefers a library icon and falls back to src without a name', async () => {
            const el = mount('ltc-icon', { library: 'core', name: 'check', src: serve(svg('one')) });
            await next(el, 'ltc-load');
            expect(el.querySelector('svg:not([data-test]) path')).not.toBeNull();

            el.name = null;
            await next(el, 'ltc-load');
            expect(rendered(el)).toBe('one');
        });

        it('clears the icon and emits ltc-error when the URL has no SVG', async () => {
            const el = mount('ltc-icon', { src: serve(svg('one')) });
            await next(el, 'ltc-load');

            el.src = serve('<p>Not found</p>', 'text/html');
            const { detail } = await next(el, 'ltc-error');

            expect(detail.error).toBeInstanceOf(Error);
            expect(el.childNodes.length).toBe(0);
        });

        it('clears the icon when src is removed', async () => {
            const el = mount('ltc-icon', { src: serve(svg('one')) });
            await next(el, 'ltc-load');

            el.removeAttribute('src');
            expect(el.childNodes.length).toBe(0);
        });

        it('ignores a slow response after src changes', async () => {
            let respond;
            const slow = new Promise(resolve => { respond = resolve; });
            const fast = serve(svg('fast'));
            const realFetch = window.fetch;
            spyOn(window, 'fetch').and.callFake(url => (
                url === '/slow.svg' ? slow : realFetch.call(window, url)
            ));
            const el = mount('ltc-icon', { src: '/slow.svg' });
            el.src = fast;
            await next(el, 'ltc-load');

            respond(new Response(svg('slow'), { headers: { 'content-type': 'image/svg+xml' } }));
            await flush();

            expect(rendered(el)).toBe('fast');
        });
    });

    it('drops whitespace between elements but keeps it inside SVG text', async () => {
        class LabelLibrary extends IconLibrary {
            resolveIconSVG() {
                return '<svg>\n  <g>\n  </g>\n  <text><tspan>a</tspan> <tspan>b</tspan></text>\n</svg>\n';
            }
        }
        registerIconLibrary('test-label', LabelLibrary);
        const el = mount('ltc-icon', { library: 'test-label', name: 'label' });
        await flush();

        expect(el.textContent).toBe('a b');
    });

    it('keeps inline content when it has no icon to load', async () => {
        const el = document.createElement('ltc-icon');
        el.innerHTML = '<svg data-test="inline"></svg>';
        document.body.append(el);
        hosts.push(el);
        await flush();

        expect(el.querySelector('[data-test="inline"]')).not.toBeNull();
    });

    it('replaces inline content when a name is set', async () => {
        const el = document.createElement('ltc-icon');
        el.innerHTML = '<svg data-test="inline"></svg>';
        document.body.append(el);
        hosts.push(el);
        await flush();
        el.library = 'core';
        el.name = 'check';
        await flush();

        expect(el.querySelector('[data-test="inline"]')).toBeNull();
        expect(el.querySelector('svg path')).not.toBeNull();
    });

    describe('sanitization', () => {
        let libraryCount = 0;

        async function renderSvg(markup) {
            const id = `test-sanitize-${++libraryCount}`;
            class CustomLibrary extends IconLibrary {
                resolveIconSVG() { return markup; }
            }
            registerIconLibrary(id, CustomLibrary);
            const el = mount('ltc-icon', { library: id, name: 'icon' });
            await flush();
            return el;
        }

        it('strips script, style, foreignObject, and non-SVG elements', async () => {
            const el = await renderSvg(
                '<img src="x" onerror="window.__iconXss = true">'
                + '<svg xmlns="http://www.w3.org/2000/svg">'
                + '<script>window.__iconXss = true;</script>'
                + '<style>body { display: none; }</style>'
                + '<foreignObject><iframe src="about:blank"></iframe></foreignObject>'
                + '<desc><img src="x" onerror="window.__iconXss = true"></desc>'
                + '<path d="M0 0h1v1z"/>'
                + '</svg>'
            );

            expect(el.querySelector('script')).toBeNull();
            expect(el.querySelector('style')).toBeNull();
            expect(el.querySelector('foreignObject')).toBeNull();
            expect(el.querySelector('iframe')).toBeNull();
            expect(el.querySelector('img')).toBeNull();
            expect(el.querySelector('desc')).not.toBeNull();
            expect(el.querySelector('path')).not.toBeNull();
            expect(window.__iconXss).toBeUndefined();
        });

        it('strips on* event handler attributes from SVG elements', async () => {
            const el = await renderSvg(
                '<svg xmlns="http://www.w3.org/2000/svg" onload="window.__iconXss = true">'
                + '<g onclick="alert(1)" onmouseover="alert(2)">'
                + '<path d="M0 0h1v1z" onfocus="alert(3)"/>'
                + '</g>'
                + '</svg>'
            );

            const svg = el.querySelector('svg');
            const group = el.querySelector('g');
            const path = el.querySelector('path');
            expect(svg.hasAttribute('onload')).toBe(false);
            expect(group.hasAttribute('onclick')).toBe(false);
            expect(group.hasAttribute('onmouseover')).toBe(false);
            expect(path.hasAttribute('onfocus')).toBe(false);
            expect(path.getAttribute('d')).toBe('M0 0h1v1z');
            expect(window.__iconXss).toBeUndefined();
        });

        it('strips unsafe URLs and external use references while keeping local fragments', async () => {
            const el = await renderSvg(
                '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">'
                + '<defs><circle id="dot" r="2"/></defs>'
                + '<a id="js" href="  &#x09;JaVaScRiPt:alert(1)"><rect/></a>'
                + '<a id="data" xlink:href="data:text/html,<script>alert(1)</script>"><rect/></a>'
                + '<use id="ext" href="https://evil.example/sprite.svg#a"/>'
                + '<use id="data-use" xlink:href="data:image/svg+xml,<svg/>"/>'
                + '<use id="local" href="#dot"/>'
                + '</svg>'
            );

            expect(el.querySelector('#js').hasAttribute('href')).toBe(false);
            expect(el.querySelector('#data').hasAttribute('xlink:href')).toBe(false);
            expect(el.querySelector('#ext').hasAttribute('href')).toBe(false);
            expect(el.querySelector('#data-use').hasAttribute('xlink:href')).toBe(false);
            expect(el.querySelector('#local').getAttribute('href')).toBe('#dot');
        });

        it('strips animation elements targeting href or event handlers but keeps safe ones', async () => {
            const el = await renderSvg(
                '<svg xmlns="http://www.w3.org/2000/svg">'
                + '<a><set id="bad-href" attributeName="href" to="javascript:alert(1)"/></a>'
                + '<rect>'
                + '<animate id="bad-on" attributeName="onmouseover" to="alert(1)"/>'
                + '<animate id="good" attributeName="opacity" from="0" to="1" onbegin="alert(1)"/>'
                + '</rect>'
                + '</svg>'
            );

            expect(el.querySelector('#bad-href')).toBeNull();
            expect(el.querySelector('#bad-on')).toBeNull();
            const good = el.querySelector('#good');
            expect(good).not.toBeNull();
            expect(good.hasAttribute('onbegin')).toBe(false);
        });
    });
});
