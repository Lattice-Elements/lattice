import '../../src/all.js';

describe('ltc-shadow', () => {
    let hosts;

    beforeEach(() => {
        hosts = [];
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
    });

    function mount(markup = '') {
        const host = document.createElement('ltc-shadow');
        host.innerHTML = markup;
        document.body.append(host);
        hosts.push(host);
        return host;
    }

    it('clones a direct template once', () => {
        const host = mount('<template><p>Shadow content</p></template>');

        expect(host.shadowRoot.querySelector('p').textContent).toBe('Shadow content');
        expect(host.querySelector(':scope > template')).not.toBeNull();
        expect(host.state.built).toBeTrue();

        host.build();
        expect(host.shadowRoot.querySelectorAll('p').length).toBe(1);
    });

    it('builds without a template', () => {
        const host = mount();

        expect(host.state.built).toBeTrue();
        expect(host.shadowRoot.childNodes.length).toBe(0);
    });

    it('marks the shadow host as a Lattice component', () => {
        expect(mount().classList.contains('ltc-shadow')).toBeTrue();
    });

    it('installs nested component styles in the shadow root', () => {
        const host = mount(`
            <template>
                <ltc-card><ltc-button>Action</ltc-button></ltc-card>
            </template>
        `);
        const root = host.shadowRoot;
        const styles = [...root.children].filter(element =>
            element.matches('style[data-lattice]')
        );
        const [style] = styles;
        const card = root.querySelector('ltc-card');
        const button = root.querySelector('ltc-button');

        expect(styles.length).toBe(1);
        expect(root.firstElementChild).toBe(style);
        expect(style.textContent).toContain('.ltc-card');
        expect(style.textContent).toContain('.ltc-button');
        expect(root.querySelector('link[rel="stylesheet"]')).toBeNull();
        expect(card.classList.contains('ltc-card')).toBeTrue();
        expect(button.classList.contains('ltc-button')).toBeTrue();
        expect(getComputedStyle(card).display).toBe('flex');
        expect(getComputedStyle(button).display).toBe('inline-flex');
    });
});
