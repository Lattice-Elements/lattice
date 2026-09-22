import CardPresenter from '../../src/components/card/CardPresenter.js';
import '../../src/components.js';

function slotKey(presenter, node) {
    if (node === presenter.body) return 'body';
    for (const key of presenter.slots) {
        if (node.hasAttribute(`data-ltc-${key}`)) return key;
    }
    return 'body';
}

describe('component slot structure', () => {
    let hosts;

    beforeEach(() => {
        hosts = [];
    });

    afterEach(() => {
        for (const host of hosts) host.remove();
        hosts = [];
    });

    function mount(tag, html) {
        const el = document.createElement(tag);
        el.innerHTML = html;
        document.body.append(el);
        hosts.push(el);
        return el;
    }

    it('button moves all content into a body wrapper inside its control', () => {
        const el = mount('ltc-button', 'Click <strong>me</strong>');
        const control = el.querySelector('button');
        expect(control).not.toBeNull();
        expect(el.presenter.body.hasAttribute('data-ltc-body')).toBeTrue();
        expect(el.presenter.body.textContent).toBe('Click me');
        expect(control.contains(el.presenter.body)).toBeTrue();
        expect(el.contains(control)).toBeTrue();
    });

    it('menu-item normalizes sections into prefix/body/suffix order', () => {
        const el = mount('ltc-menu-item',
            '<span data-ltc-suffix>suffix</span>' +
            'body text' +
            '<span data-ltc-prefix>prefix</span>');
        expect([...el.children].map(node => slotKey(el.presenter, node)))
            .toEqual(['prefix', 'body', 'suffix']);
        expect(el.getAttribute('tabindex')).toBe('-1');
        expect(el.presenter.body.textContent).toContain('body text');
    });

    it('card normalizes sections into media/header/body/footer order', () => {
        const root = document.createElement('div');
        root.innerHTML =
            '<div data-ltc-footer>footer</div>' +
            '<div data-ltc-media>media</div>' +
            '<p>body text</p>' +
            '<h2 data-ltc-header>header</h2>';
        const presenter = new CardPresenter(root);
        presenter.build();
        expect([...root.children].map(node => slotKey(presenter, node)))
            .toEqual(['media', 'header', 'body', 'footer']);
        expect(presenter.body.textContent).toContain('body text');
    });
});
