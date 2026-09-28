import '../../src/all.js';

describe('ltc-shadow', () => {
    let host;

    afterEach(() => host?.remove());

    it('waits for parser-inserted template content before building', async () => {
        host = document.createElement('div');
        document.body.append(host);
        host.insertAdjacentHTML(
            'beforeend',
            '<ltc-shadow no-stylesheet><template><p>Shadow content</p></template></ltc-shadow>'
        );

        await Promise.resolve();

        const shadow = host.querySelector('ltc-shadow');
        expect(shadow.shadowRoot.textContent).toContain('Shadow content');
        expect(shadow.state.built).toBeTrue();
    });

    it('works without a direct template child', () => {
        const shadow = document.createElement('ltc-shadow');
        shadow.setAttribute('no-stylesheet', '');

        expect(() => shadow.build()).not.toThrow();
        expect(shadow.state.built).toBeTrue();
    });
});
