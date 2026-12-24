import IconLibrary from './IconLibrary.js';

const SVG_CONTENT_TYPE = 'image/svg+xml';

export default class UrlIconLibrary extends IconLibrary {
    #resolver;
    #requests = new Map();

    constructor(resolver) {
        super();
        this.#resolver = resolver;
    }

    resolveIconSVG(iconName) {
        if (!this.#requests.has(iconName))
            this.#requests.set(iconName, this.fetchIconSVG(iconName));
        return this.#requests.get(iconName);
    }

    async fetchIconSVG(iconName) {
        const response = await fetch(this.#resolver(iconName));
        const contentType = response.headers.get('content-type') ?? '';
        if (!response.ok || !contentType.startsWith(SVG_CONTENT_TYPE)) return null;
        return response.text();
    }
}
