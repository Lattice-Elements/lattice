import UrlIconLibrary from '../../src/core/UrlIconLibrary.js';

const SVG = '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h1v1H0z"/></svg>';

describe('UrlIconLibrary', () => {
    const urls = [];

    function serve(content, type) {
        const url = URL.createObjectURL(new Blob([content], { type }));
        urls.push(url);
        return url;
    }

    afterEach(() => {
        for (const url of urls.splice(0)) URL.revokeObjectURL(url);
    });

    it('resolves the SVG at the URL the resolver returns', async () => {
        const url = serve(SVG, 'image/svg+xml');
        const names = [];
        const library = new UrlIconLibrary(name => {
            names.push(name);
            return url;
        });

        expect(await library.resolveIconSVG('gear')).toBe(SVG);
        expect(names).toEqual(['gear']);
    });

    it('requests each icon once', async () => {
        const url = serve(SVG, 'image/svg+xml');
        let requests = 0;
        const library = new UrlIconLibrary(() => {
            requests++;
            return url;
        });

        await Promise.all([library.resolveIconSVG('gear'), library.resolveIconSVG('gear')]);
        await library.resolveIconSVG('gear');

        expect(requests).toBe(1);
    });

    it('resolves null for a response that is not an SVG', async () => {
        const url = serve('<!doctype html><p>Not found</p>', 'text/html');
        const library = new UrlIconLibrary(() => url);

        expect(await library.resolveIconSVG('missing')).toBeNull();
    });
});
