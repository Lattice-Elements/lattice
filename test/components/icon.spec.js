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
});
